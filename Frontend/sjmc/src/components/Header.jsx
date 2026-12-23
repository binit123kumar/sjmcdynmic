
import { useEffect, useMemo, useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { buildApiUrl } from "../utils/api";
import "./sjmc-theme.css";
import DatabaseImage from "./DatabaseImage";

const Header = () => {
  const [showSocialConnect, setShowSocialConnect] = useState(false);
  const [settings, setSettings] = useState(null);
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [language, setLanguage] = useState("EN");
  const [query, setQuery] = useState("");

  const navigate = useNavigate();

  // Load website settings
  useEffect(() => {
    const controller = new AbortController();

    const loadSettings = async () => {
      try {
        const response = await fetch(buildApiUrl("/api/settings"), {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Unable to load website settings");
        }

        const result = await response.json();

        if (!controller.signal.aborted) {
          setSettings(result.data || null);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Header settings error:", error);
        }
      }
    };

    loadSettings();

    return () => controller.abort();
  }, []);

  // Load active courses from database
  useEffect(() => {
    const controller = new AbortController();

    const loadCourses = async () => {
      try {
        const response = await fetch(
          buildApiUrl("/api/courses?activeOnly=true"),
          {
            signal: controller.signal
          }
        );

        if (!response.ok) {
          throw new Error("Unable to load academic courses");
        }

        const result = await response.json();

        const responseData =
          result.data ??
          result.courses ??
          [];

        const courseList = Array.isArray(responseData)
          ? responseData
          : [];

        const activeCourses = courseList
          .filter(
            course =>
              course &&
              course.id != null &&
              course.isActive !== false &&
              course.isActive !== 0
          )
          .sort(
            (a, b) =>
              (a.displayOrder || 0) -
              (b.displayOrder || 0)
          );

        if (!controller.signal.aborted) {
          setCourses(activeCourses);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Academic courses error:", error);
          setCourses([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCoursesLoading(false);
        }
      }
    };

    loadCourses();

    return () => controller.abort();
  }, []);

  // Existing website search index
  // Course entries are generated dynamically from database.
  const searchIndex = useMemo(() => {
    const existingPages = [
      { title: "Home", path: "/" },
      { title: "About us", path: "/About" },
      { title: "Vision & Mission", path: "/Vision_and_mission" },
      { title: "Role of SJMC", path: "/RoleOfSJMC" },
      { title: "Our Gallery", path: "/Some_moments" },
      { title: "Founder Director", path: "/Founder_Director" },
      { title: "Careers", path: "/Careers" },
      { title: "Admissions", path: "/upcomingEvents" },
      { title: "Upcoming Events", path: "/upcomingEvents" },
      { title: "Head of Department", path: "/Faculty" },
      { title: "Regular Faculty", path: "/Consultant" },
      { title: "Guest Faculty", path: "/GuestFaculty" },
      { title: "Staff", path: "/Staff" },
      { title: "Student Activities", path: "/Student_activities" },
      { title: "Library", path: "/Library" },
      { title: "Media Center", path: "/Media_Center" },
      { title: "Aryabhatta Times", path: "/page38" },
      { title: "Studio", path: "/Studio" },
      { title: "Media Lab", path: "/Media_lab" },
      { title: "Smart Class", path: "/SmartClass" },
      { title: "Conference Room", path: "/Conference" },
      { title: "Seminar Hall", path: "/Seminar" },
      { title: "Contact", path: "/Contact" }
    ];

    const dynamicCourses = courses.map(course => ({
      title: course.name,
      path: `/MA/${course.id}`
    }));

    return [...existingPages, ...dynamicCourses];
  }, [courses]);

  // Search functionality
  const handleSearch = event => {
    event.preventDefault();

    const term = query.trim().toLowerCase();

    if (!term) return;

    const match = searchIndex.find(item =>
      item.title.toLowerCase().includes(term)
    );

    if (match) {
      setQuery("");
      navigate(match.path);
    }
  };

  return (
    <header>

      {/* Top utility bar */}
      <div className="sjmc-topbar d-none d-lg-block">

        <div className="container d-flex justify-content-between align-items-center flex-wrap">

          <div>
            {settings?.email && (
              <span>
                <i className="fa fa-envelope me-1"></i>
                {settings.email}
              </span>
            )}

            {settings?.phone && (
              <span className="ms-3">
                <i className="fa fa-phone me-1"></i>
                {settings.phone}
              </span>
            )}

            {settings?.address && (
              <span className="ms-3">
                <i className="fa fa-map-marker me-1"></i>
                {settings.address}
              </span>
            )}
          </div>

          <div>

            <a href="https://akubihar.ac.in" target="_blank" rel="noreferrer">
              AKU Portal
            </a>

            <a href="https://akubihar.ac.in/rti/rti.aspx" target="_blank" rel="noreferrer">
              RTI
            </a>

            <a href="https://akubihar.ac.in/Alumni/alumniHome.aspx" target="_blank" rel="noreferrer">
              Alumni
            </a>

            <a href="https://akubihar.ac.in/Administration/Recruitments.aspx" target="_blank" rel="noreferrer">
              Careers
            </a>

            <a href="https://akubihar.ac.in/Administration/FeedBack.aspx" target="_blank" rel="noreferrer">
              Feedback
            </a>

            {settings?.facebook && (
              <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                <i className="fa fa-facebook"></i>
              </a>
            )}

            {settings?.twitter && (
              <a href={settings.twitter} target="_blank" rel="noreferrer" aria-label="Twitter">
                <i className="fa fa-twitter"></i>
              </a>
            )}

            {settings?.youTube && (
              <a href={settings.youTube} target="_blank" rel="noreferrer" aria-label="YouTube">
                <i className="fa fa-youtube"></i>
              </a>
            )}

            {settings?.instagram && (
              <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <i className="fa fa-instagram"></i>
              </a>
            )}

            <span className="sjmc-lang-switch ms-2">

              <button
                type="button"
                className={language === "EN" ? "active" : ""}
                onClick={() => setLanguage("EN")}
              >
                EN
              </button>

              <button
                type="button"
                className={language === "HI" ? "active" : ""}
                onClick={() => setLanguage("HI")}
              >
                हिं
              </button>

            </span>

          </div>
        </div>
      </div>

      {/* Main branding header */}
      <div className="sjmc-branding">

        <div className="container">

          <div className="row align-items-center gy-3">

            {/* University identity */}
            <div className="col-lg-3 col-md-4 col-12">

              <div className="sjmc-aku-brand d-flex align-items-center gap-2">

                <span className="sjmc-aku-logo-frame">

                  <DatabaseImage
                    imagePath={settings?.logoPath}
                    alt={`${settings?.siteName || "SJMC"} logo`}
                    className="sjmc-aku-logo"
                  />

                </span>

                <div>
                  <div className="sjmc-aku-name">
                    Aryabhatta Knowledge University
                  </div>

                  <div className="sjmc-aku-hindi">
                    आर्यभट्ट ज्ञान विश्वविद्यालय
                  </div>

                  <div className="sjmc-aku-city">
                    Patna, Bihar
                  </div>
                </div>

              </div>
            </div>

            {/* SJMC identity */}
            <div className="col-lg-5 col-md-8 col-12 text-lg-center">

              <Link to="/" className="text-decoration-none">

                <h1 className="sjmc-main-title">
                  {settings?.siteName || "SJMC"}
                </h1>

                <p className="sjmc-main-sub mb-0">
                  School of Journalism and Mass Communication
                </p>

                <p className="sjmc-main-aku mb-0">
                  Aryabhatta Knowledge University
                </p>

              </Link>

            </div>

            {/* Search and Login */}
            <div className="col-lg-4 col-md-12 col-12">

              <div className="d-flex justify-content-lg-end justify-content-center flex-wrap gap-2 sjmc-search-col">

                <form
                  className="sjmc-search-group"
                  role="search"
                  onSubmit={handleSearch}
                >

                  <input
                    className="sjmc-search-input"
                    type="text"
                    placeholder="Search SJMC..."
                    value={query}
                    onChange={event => setQuery(event.target.value)}
                    aria-label="Search SJMC"
                  />

                  <button
                    type="submit"
                    className="sjmc-search-btn"
                    aria-label="Search"
                  >
                    <i className="fa fa-search"></i>
                  </button>

                </form>

                <Link to="/admin/login" className="sjmc-btn-orange">
                  Student Login
                </Link>

              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main navigation */}
      <nav className="navbar navbar-expand-lg sjmc-navbar sticky-top">

        <div className="container">

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#sjmcMainNav"
            aria-controls="sjmcMainNav"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="sjmcMainNav">

            <ul className="navbar-nav me-auto">

              {/* About SJMC */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#about"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  About SJMC
                </a>

                <ul className="dropdown-menu">

                  <li>
                    <NavLink to="/About" className="dropdown-item">
                      About us
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Vision_and_mission" className="dropdown-item">
                      Vision &amp; Mission
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/RoleOfSJMC" className="dropdown-item">
                      Role of SJMC
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Founder_Director" className="dropdown-item">
                      Founder Director
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Careers" className="dropdown-item">
                      Careers
                    </NavLink>
                  </li>

                </ul>
              </li>

              {/* Academics - Database driven */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#academics"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Academics
                </a>

                <ul className="dropdown-menu">

                  {coursesLoading ? (

                    <li>
                      <span className="dropdown-item-text">
                        Loading Courses...
                      </span>
                    </li>

                  ) : courses.length > 0 ? (

                    courses.map(course => (

                      <li key={course.id}>

                        <NavLink
                          to={`/MA/${course.id}`}
                          className="dropdown-item"
                        >
                          {course.name}
                        </NavLink>

                      </li>

                    ))

                  ) : (

                    <li>
                      <span className="dropdown-item-text">
                        No active courses available
                      </span>
                    </li>

                  )}

                </ul>
              </li>

              {/* Admissions */}
              <li className="nav-item">

                <NavLink to="/upcomingEvents" className="nav-link">
                  Admissions
                </NavLink>

              </li>

              {/* Faculty */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#faculty"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Faculty
                </a>

                <ul className="dropdown-menu">

                  <li>
                    <NavLink to="/Faculty" className="dropdown-item">
                      Head of Department
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Consultant" className="dropdown-item">
                      Regular Faculty
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/GuestFaculty" className="dropdown-item">
                      Guest Faculty
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Staff" className="dropdown-item">
                      Staff
                    </NavLink>
                  </li>

                </ul>
              </li>

              {/* Students */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#students"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Students
                </a>

                <ul className="dropdown-menu">

                  <li>
                    <NavLink to="/Student_activities" className="dropdown-item">
                      Student Activities
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/StudentLens" className="dropdown-item">
                      Student Lens
                    </NavLink>
                  </li>

                </ul>
              </li>

              {/* Media and Events */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#media"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Media &amp; Events
                </a>

                <ul className="dropdown-menu">

                  <li>
                    <NavLink to="/Some_moments" className="dropdown-item">
                      Our Gallery
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Media_Center" className="dropdown-item">
                      Media Center
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/upcomingEvents" className="dropdown-item">
                      Upcoming Events
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/page38" className="dropdown-item">
                      Aryabhatta Times
                    </NavLink>
                  </li>

                </ul>
              </li>

              {/* Research and Facilities */}
              <li className="nav-item dropdown">

                <a
                  className="nav-link dropdown-toggle"
                  href="#research-facilities"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  Research &amp; Facilities
                </a>

                <ul className="dropdown-menu">

                  <li>
                    <NavLink to="/PhD" className="dropdown-item">
                      Research
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Library" className="dropdown-item">
                      Library
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Studio" className="dropdown-item">
                      Audio/Visual/Virtual Studio
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Media_lab" className="dropdown-item">
                      Print/Digital Media Lab
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/SmartClass" className="dropdown-item">
                      Smart Class
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Conference" className="dropdown-item">
                      Conference Room
                    </NavLink>
                  </li>

                  <li>
                    <NavLink to="/Seminar" className="dropdown-item">
                      Seminar Hall
                    </NavLink>
                  </li>

                </ul>
              </li>

              {/* Contact */}
              <li className="nav-item">

                <NavLink to="/Contact" className="nav-link">
                  Contact
                </NavLink>

              </li>

            </ul>

            {/* Navigation actions */}
            <div className="sjmc-nav-actions">

              <a
                href="https://sjmc-clubs.proboards.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="sjmc-nav-pill"
              >
                <i className="fa fa-star"></i>
                SJMC Club Forum
                <i className="fa fa-comments"></i>
              </a>

              <div className="sjmc-social-wrapper">

                <button
                  type="button"
                  className="sjmc-nav-pill"
                  onClick={() =>
                    setShowSocialConnect(open => !open)
                  }
                  aria-expanded={showSocialConnect}
                >
                  <i className="fa fa-star"></i>
                  Social Connect
                  <i className="fa fa-share-alt"></i>
                </button>

                {showSocialConnect && (

                  <div className="sjmc-social-menu">

                    <a
                      href="https://www.facebook.com/people/School-of-Journalism-and-Mass-Communication-Patna/100063903589436/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Facebook
                    </a>

                    <a
                      href="https://x.com/PatnaSjmc"
                      target="_blank"
                      rel="noreferrer"
                    >
                      X (Twitter)
                    </a>

                    <a
                      href="https://www.youtube.com/@AryabhattaKnowledgeUniversity"
                      target="_blank"
                      rel="noreferrer"
                    >
                      AKU YouTube
                    </a>

                    <a
                      href="https://www.youtube.com/@schoolofjournalismmasscomm6140"
                      target="_blank"
                      rel="noreferrer"
                    >
                      SJMC YouTube
                    </a>

                    <a
                      href="https://wa.me/919241027682"
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp
                    </a>

                  </div>
                )}

              </div>
            </div>

            <Link
              to="/admin/login"
              className="sjmc-btn-orange d-lg-none mt-2 mb-2"
            >
              Student Login
            </Link>

          </div>
        </div>
      </nav>

    </header>
  );
};

export default Header;
