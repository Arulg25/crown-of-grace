import Link from "next/link";

const ADDRESS_LINES = ["4/12 Kandasamy Nagar, Poonamallee", "Chennai 600056"];
const ADDRESS = ADDRESS_LINES.join(", ");
const WHATSAPP = "917358670337";
const WHATSAPP_DISPLAY = "+91 73586 70337";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <span className="footer-crown">♕</span>
        <h2>Crown of Grace</h2>
        <p>Graceful accessories for every beautiful moment.</p>
      </div>
      <div>
        <strong>Shop</strong>
        <Link href="/catalog?category=Chains">Chains</Link>
        <Link href="/catalog?category=Earrings">Earrings</Link>
        <Link href="/catalog?category=Bangles">Bangles</Link>
      </div>
      <div>
        <strong>Contact</strong>
        <ul className="footer-contact">
          <li>
            <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">
              <span className="contact-icon contact-whatsapp">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                  <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
                </svg>
              </span>
              <span className="contact-text"><small>WhatsApp</small>{WHATSAPP_DISPLAY}</span>
            </a>
          </li>
          <li>
            <a href="https://www.instagram.com/Crown_of_grace" target="_blank" rel="noreferrer">
              <span className="contact-icon contact-instagram">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </span>
              <span className="contact-text"><small>Instagram</small>@Crown_of_grace</span>
            </a>
          </li>
          <li>
            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`} target="_blank" rel="noreferrer" title="Open in Google Maps">
              <span className="contact-icon contact-location">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true">
                  <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
                </svg>
              </span>
              <span className="contact-text"><small>Visit us</small><address>{ADDRESS_LINES[0]}<br />{ADDRESS_LINES[1]}</address></span>
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
