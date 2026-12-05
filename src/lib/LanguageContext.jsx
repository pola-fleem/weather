import { createContext, useContext } from "react";
import { tr } from "./i18n.js";

const LanguageContext = createContext("en");
export const LanguageProvider = LanguageContext.Provider;
export const useLanguage = () => {
  const lang = useContext(LanguageContext);
  return { lang, t: (key) => tr(lang, key), locale: lang === "ar" ? "ar-EG" : "en-US" };
};
