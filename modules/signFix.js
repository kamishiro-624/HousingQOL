import settings from "../config";

function hideUnableToLocateSign(event) {
  if (settings.settings.signFix) {
    cancel(event);
  }
}

register("chat", hideUnableToLocateSign).setCriteria("Unable to locate sign at ${*}");
register("chat", hideUnableToLocateSign).setCriteria(/^\uFF35\uFF4E\uFF41\uFF42\uFF4C\uFF45[\s\u3000]\uFF54\uFF4F[\s\u3000]\uFF4C\uFF4F\uFF43\uFF41\uFF54\uFF45[\s\u3000]\uFF53\uFF49\uFF47\uFF4E[\s\u3000]\uFF41\uFF54[\s\u3000].+/);