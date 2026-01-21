import admin from "firebase-admin";
import crypto from "crypto";

export interface CallPayload {
  deviceToken: string;
  callerName: string;
  callerNumber: string;
}

export interface TopicPayload {
  topic: string;
  title: string;
  body: string;
  extraData?: Record<string, string>;
}

export class FCMService {
  /**
   * Sends a data-only message to trigger an incoming call UI
   */
  static async sendIncomingCall({
    deviceToken,
    callerName,
    callerNumber,
  }: CallPayload): Promise<string> {
    const message: admin.messaging.Message = {
      token: deviceToken,
      android: { priority: "high" },
      data: {
        type: "incoming_call",
        caller_name: callerName,
        caller_number: callerNumber,
        uuid: crypto.randomUUID(),
      },
    };

    return admin.messaging().send(message);
  }

  /**
   * Sends a notification to a specific topic
   */
  static async sendTopicNotification({
    topic,
    title,
    body,
    extraData = {},
  }: TopicPayload): Promise<string> {
    const message: admin.messaging.Message = {
      topic,
      notification: { title, body },
      data: {
        ...extraData,
        click_action: "FLUTTER_NOTIFICATION_CLICK",
      },
      android: {
        priority: "high",
        notification: {
          sound: "default",
          channelId: "high_importance_channel",
        },
      },
    };

    return admin.messaging().send(message);
  }
}
