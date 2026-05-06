/**
 * Requests permission for browser push notifications.
 */
export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.warn("This browser does not support desktop notification");
    return;
  }

  if (Notification.permission !== "denied" && Notification.permission !== "granted") {
    await Notification.requestPermission();
  }
}

/**
 * Shows a browser notification if the document is hidden and permission is granted.
 * @param title - The title of the notification.
 * @param body - The body text of the notification.
 */
export function showNotification(title: string, body: string) {
  if (
    Notification.permission === "granted" &&
    document.hidden
  ) {
    const notification = new Notification(title, {
      body: body.length > 100 ? body.substring(0, 100) + "..." : body,
      icon: "/logo.jpg", // Using the existing logo
    });

    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  }
}
