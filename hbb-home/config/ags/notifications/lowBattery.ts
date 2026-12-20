import Battery from "gi://AstalBattery"
import Notifd from "gi://AstalNotifd"
import { execAsync } from "ags/process"
// NOTE: we call this in app.ts so its only once and not per monitor

// in [0,1], do <= threshold
const threshold = 0.10

// notify-send is exec async so
// -> id only exists when notify-send returns
// basically we need to keep track of
// -> did we send out the notif and are waiting for it
// -> is it the latest one? e.g. if we do a quick unplug replug,
//    thats two waitings so maybe it races
// -> did it return and therefore give us the id?
// we keep track of the id so that we can auto dismiss it, is all
type WarningNotif = { id?: number }

export function watchLowBattery() {
  const battery = Battery.get_default()
  const notifd = Notifd.get_default()
  let activeWarningNotif: WarningNotif | null = null

  function clearCurrentWarning() {
    const id = activeWarningNotif?.id
    activeWarningNotif = null
    if (id !== undefined) notifd.get_notification(id)?.dismiss()
  }

  // attaches to battery signals, closure to write to activeWarningNotif
  function checkLowBattery() {
    if (battery.state !== Battery.State.DISCHARGING || battery.percentage > threshold) {
      clearCurrentWarning()
      return
    }
    if (activeWarningNotif) return // no dup

    const thisWarningNotif: WarningNotif = {}
    activeWarningNotif = thisWarningNotif
    const percent = Math.floor(battery.percentage * 100)
    execAsync([
      "notify-send", "--print-id",
      "-a", "Power", "-u", "critical", "-i", "battery-caution-symbolic",
      "Low battery", `${percent}% remaining. Plug in your charger.`,
    ]).then(output => {
      const notifID = Number(output)
      // charging may have started before notify-send returned this warning's id
      // its basically the same result as doing a counter++ for "latest sendout"
      if (activeWarningNotif !== thisWarningNotif)
        // clears old warning notif (i.e. race)
        notifd.get_notification(notifID)?.dismiss()
      else
        thisWarningNotif.id = notifID
    }).catch(error => {
      if (activeWarningNotif === thisWarningNotif) activeWarningNotif = null
      console.error(
        "could not send low battery notification because:", error
      )
    })
  }

  const signals = [
    battery.connect("notify::percentage", checkLowBattery),
    battery.connect("notify::state", checkLowBattery),
  ]
  checkLowBattery()
  return () => {
    // cleanup
    signals.forEach(id => battery.disconnect(id))
    clearCurrentWarning()
  }
}
