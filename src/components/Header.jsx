import { BRAND } from "../config.js";
import badge from "../assets/badge.png";

export default function Header() {
  return (
    <header className="top">
      <div className="brand">
        <img src={badge} alt="" />
        <b>{BRAND.name}</b>
      </div>
      <div className="tag">
        <i />
        {BRAND.drop} &middot; Waitlist open
      </div>
    </header>
  );
}
