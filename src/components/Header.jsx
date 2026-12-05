import SearchBar from "./SearchBar.jsx";
import { APP_NAME } from "../config.js";

export default function Header(props) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill="#ffd27a" />
          <path d="M9 24a6 6 0 0 1 1.2-11.9A8 8 0 0 1 25.6 14 5 5 0 0 1 24 24z" fill="#fff" fillOpacity=".92" />
        </svg>
        <span className="text-xl font-semibold tracking-tight">{APP_NAME}</span>
      </div>
      <SearchBar {...props} />
    </header>
  );
}
