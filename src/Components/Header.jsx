
import { useState } from "react";
import "../styles/Header.css";
import { Link } from "react-router-dom";
import logo_img from "../assets/logo/logo.png";
import cart_img from "../assets/cart.png";
import { FiUser } from "react-icons/fi";

function Header({ cart }) {

    const totalItems = cart.reduce(
        (acc, item) => acc + item.quantity,
        0
    );

    const [isOpenMenu, setIsOpenMenu] = useState(false);
    const [isOpenMenuMobile, setIsOpenMenuMobile] = useState(false);

    // Fermer le menu mobile après navigation
    const closeMenus = () => {
        setIsOpenMenuMobile(false);
        setIsOpenMenu(false);
    };

    return (
        <header className="Header">

            <div className="Header_top">

                {/* ==========================
                    MENU HAMBURGER MOBILE
                ========================== */}

                <button
                    type="button"
                    className="Header_btn-menuDeroulantMobile"
                    onClick={() =>
                        setIsOpenMenuMobile(!isOpenMenuMobile)
                    }
                    aria-label="Ouvrir le menu"
                    aria-expanded={isOpenMenuMobile}
                >
                    ☰
                </button>

                {/* ==========================
                    NAVIGATION
                ========================== */}

                <nav
                    className={`Header_main-liste ${
                        isOpenMenuMobile ? "Header_navOpen" : ""
                    }`}
                >
                    <ul>
                        <li>
                            <Link to="/" onClick={closeMenus}>
                                Accueil
                            </Link>
                        </li>

                        <li>
                            <Link to="/Boutique" onClick={closeMenus}>
                                Boutique
                            </Link>
                        </li>

                        <li>
                            <div
                                className="Header_menu-deroulant"
                                onMouseEnter={() => setIsOpenMenu(true)}
                                onMouseLeave={() => setIsOpenMenu(false)}
                            >
                                <button
                                    type="button"
                                    className="Header_btn-menu-deroulant"
                                    onClick={() =>
                                        setIsOpenMenu(!isOpenMenu)
                                    }
                                    aria-expanded={isOpenMenu}
                                >
                                    Informations
                                </button>

                                {isOpenMenu && (
                                    <ul className="Header_menu-liste">

                                        <li>
                                            <Link
                                                to="/AboutUs"
                                                onClick={closeMenus}
                                            >
                                                À propos de nous
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                to="/ContactForm"
                                                onClick={closeMenus}
                                            >
                                                Contact
                                            </Link>
                                        </li>

                                        <li>
                                            <Link
                                                to="/FAQ"
                                                onClick={closeMenus}
                                            >
                                                FAQ
                                            </Link>
                                        </li>

                                    </ul>
                                )}
                            </div>
                        </li>

                        <li>
                            <Link
                                to="/LoginPage"
                                onClick={closeMenus}
                            >
                                Mon compte
                            </Link>
                        </li>
                    </ul>
                </nav>

                {/* ==========================
                    LOGO CENTRAL
                ========================== */}

                <div className="Header_logo-container">
                    <Link
                        to="/"
                        className="Header_logo"
                        onClick={closeMenus}
                    >
                        <img
                            src={logo_img}
                            alt="L&F RAZA"
                            className="Header_logo-img"
                        />
                    </Link>
                </div>

                {/* ==========================
                    COMPTE ET PANIER
                ========================== */}

                <div className="Header_right">

                    <Link
                        to="/LoginPage"
                        className="Header_account"
                        aria-label="Mon compte"
                        onClick={closeMenus}
                    >
                        <FiUser />
                    </Link>

                    <Link
                        to="/Cart"
                        className="Header_cart"
                        aria-label={`Panier : ${totalItems} article(s)`}
                        onClick={closeMenus}
                    >
                        <img
                            src={cart_img}
                            alt=""
                            className="Header_cart-img"
                        />

                        {/* COMPTEUR DANS LE PANIER */}
                        <span className="Header_cart-count">
                            {totalItems}
                        </span>
                    </Link>

                </div>

            </div>

        </header>
    );
}

export default Header;
