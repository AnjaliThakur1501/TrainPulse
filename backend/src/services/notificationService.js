const Notification = require('../models/Notification');
const User = require('../models/User');
const Station = require('../models/Station');
const { translate } = require('../utils/localizer');

/**
 * Triggers and saves localized notifications for all users tracking a train
 * @param {Object} train - The Train Mongoose document
 * @param {Object} status - The TrainStatus document containing updated telemetry
 * @param {Object} prediction - The forecasting output from predictionService
 */
const triggerNotifications = async (train, status, prediction) => {
  try {
    // 1. Find all users tracking this train (either favorited or active journey)
    const trackingUsers = await User.find({
      $or: [
        { favoriteTrains: train._id },
        { activeJourneys: train._id }
      ]
    });

    if (trackingUsers.length === 0) return;

    // 2. Identify potential notification triggers based on status and prediction
    const notificationsToCreate = [];

    // Trigger A: Train Arrived
    if (status.status === 'ARRIVED') {
      const destName = train.destinationStation ? train.destinationStation.stationName : 'Destination';
      notificationsToCreate.push({
        type: 'TRAIN_ARRIVED',
        titleKey: 'TRAIN_ARRIVED_TITLE',
        msgKey: 'TRAIN_ARRIVED_MSG',
        placeholders: { trainNumber: train.trainNumber, trainName: train.trainName, station: destName }
      });
    }

    // Trigger B: Major Delay Predicted (> 30 mins)
    const delay = prediction.destination ? prediction.destination.expectedDelay : status.currentDelay;
    if (delay >= 30) {
      notificationsToCreate.push({
        type: 'MAJOR_DELAY',
        titleKey: 'MAJOR_DELAY_TITLE',
        msgKey: 'MAJOR_DELAY_MSG',
        placeholders: { trainNumber: train.trainNumber, trainName: train.trainName, delay: delay.toString() }
      });
    } else if (delay > 5) {
      // Trigger C: Standard Delay Increased
      notificationsToCreate.push({
        type: 'DELAY_INCREASED',
        titleKey: 'DELAY_INCREASED_TITLE',
        msgKey: 'DELAY_INCREASED_MSG',
        placeholders: { trainNumber: train.trainNumber, trainName: train.trainName, delay: delay.toString() }
      });
    }

    // Trigger D: Approaching Station
    if (status.status === 'APPROACHING' && status.nextStation) {
      const stationName = status.nextStation.stationName;
      const expectedTime = prediction.nextStation ? new Date(prediction.nextStation.predictedArrival).toLocaleTimeString() : 'soon';
      
      notificationsToCreate.push({
        type: 'APPROACHING_STATION',
        titleKey: 'APPROACHING_STATION_TITLE',
        msgKey: 'APPROACHING_STATION_MSG',
        placeholders: { trainNumber: train.trainNumber, trainName: train.trainName, station: stationName, time: expectedTime }
      });
    }

    // Trigger E: Destination Approaching
    if (prediction.upcomingStations && prediction.upcomingStations.length === 1 && status.status === 'RUNNING') {
      const destName = train.destinationStation ? train.destinationStation.stationName : 'Destination';
      const expectedTime = prediction.destination ? new Date(prediction.destination.predictedArrival).toLocaleTimeString() : 'soon';
      
      notificationsToCreate.push({
        type: 'DESTINATION_APPROACHING',
        titleKey: 'DESTINATION_APPROACHING_TITLE',
        msgKey: 'DESTINATION_APPROACHING_MSG',
        placeholders: { trainNumber: train.trainNumber, trainName: train.trainName, station: destName, time: expectedTime }
      });
    }

    // 3. For each tracking user, build and save localized notifications
    for (const user of trackingUsers) {
      const userLang = user.preferredLanguage || 'English';

      for (const notifItem of notificationsToCreate) {
        // Prevent spam/duplicate notifications of the same type within 15 minutes
        const fifteenMinsAgo = new Date(Date.now() - 15 * 60 * 1000);
        const duplicateExists = await Notification.exists({
          userId: user._id,
          trainId: train._id,
          type: notifItem.type,
          createdAt: { $gte: fifteenMinsAgo }
        });

        if (duplicateExists) continue; // Skip saving to avoid spamming the user

        // Localize message & title
        const title = translate(notifItem.titleKey, userLang, notifItem.placeholders);
        const message = translate(notifItem.msgKey, userLang, notifItem.placeholders);

        await Notification.create({
          userId: user._id,
          trainId: train._id,
          type: notifItem.type,
          title,
          message,
          read: false
        });
      }
    }
  } catch (err) {
    console.error('Failed to trigger notifications:', err);
  }
};

module.exports = {
  triggerNotifications
};
