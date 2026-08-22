import { Link } from "react-router-dom";

const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">

        <div className="site-footer__brand">
          <span className="site-footer__logo">CatFinder</span>
          <p className="site-footer__tagline">
            Vi hjälper katter att hitta hem till sina familjer runt om i Sverige.
          </p>
        </div>

        <div className="site-footer__col">
          <h4 className="site-footer__heading">Snabblänkar</h4>
          <ul className="site-footer__list">
            <li><Link to="/">Hem</Link></li>
            <li><Link to="/advertisements">Annonser</Link></li>
            <li><Link to="/register">Skapa konto</Link></li>
            <li><Link to="/login">Logga in</Link></li>
          </ul>
        </div>

        <div className="site-footer__col">
          <h4 className="site-footer__heading">Kontakt</h4>
          <ul className="site-footer__list site-footer__list--contact">
            <li>
              <span className="site-footer__contact-label">Ansvarig</span>
              <span>Nazar</span>
            </li>
            <li>
              <span className="site-footer__contact-label">Teknisk support</span>
              <span>support@catfinder.site</span>
            </li>
            <li>
              <span className="site-footer__contact-label">Allmänna frågor</span>
            </li>
            <li>
              <a href="mailto:support@catfinder.se">ask@catfinder.site</a>
            </li>
          </ul>
        </div>

      </div>

      <div className="site-footer__bottom">
        <p>
          &copy; {YEAR} CatFinder. Alla rättigheter förbehållna.&ensp;&middot;&ensp;
          CatFinder&trade; är ett registrerat varumärke som tillhör CatFinder AB.&ensp;&middot;&ensp;
          <Link to="/privacy">Integritetspolicy</Link>&ensp;&middot;&ensp;
          <Link to="/terms">Användarvillkor</Link>
        </p>
      </div>
    </footer>
  );
}
