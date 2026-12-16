
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './sjmc-theme.css';

import aboutImg from '../asset/about.webp';
import heroCampus from '../asset/home_slider_1.webp';
import heroMedia from '../asset/home_slider_2.webp';

import Home from '../components/HomeButton';
import Track from '../components/traffic';
import StudentLens from '../components/StudentLens';
import ImageSlider from './Slider';
import VerticalButtons from './ClubsButton';

import { API_BASE } from '../utils/api';

const DEFAULT_PILLARS = [
    'Media',
    'Society',
    'Knowledge',
    'Responsible Communication'
];

const getPillars = (value) => {
    if (Array.isArray(value)) return value;

    if (!value || typeof value !== 'string') return [];

    try {
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const MainContent = () => {
    const [newsItems, setNewsItems] = useState([]);
    const [events, setEvents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [aboutItems, setAboutItems] = useState([]);
    const [galleryItems, setGalleryItems] = useState([]);
    const [quickLinks, setQuickLinks] = useState([]);
    const [heroContent, setHeroContent] = useState(null);
    const [siteStats, setSiteStats] = useState([]);

    const [galleryLoading, setGalleryLoading] = useState(true);
    const [galleryError, setGalleryError] = useState('');

    useEffect(() => {
        let mounted = true;

        const loadData = async (endpoint, setter) => {
            try {
                const response = await fetch(`${API_BASE}${endpoint}`);

                if (!response.ok) {
                    throw new Error(`Unable to load ${endpoint}`);
                }

                const json = await response.json();

                if (mounted) {
                    setter(json.data || []);
                }
            } catch (error) {
                console.error(error);
                if (mounted) setter([]);
            }
        };

        loadData('/api/news?activeOnly=true', setNewsItems);
        loadData('/api/events?activeOnly=true', setEvents);
        loadData('/api/courses?activeOnly=true', setCourses);
        loadData('/api/quicklink', setQuickLinks);
        loadData('/api/sitestat', setSiteStats);

        fetch(`${API_BASE}/api/about`)
            .then(response => {
                if (!response.ok) throw new Error('About API failed');
                return response.json();
            })
            .then(json => {
                if (mounted) {
                    setAboutItems(
                        (json.data || []).filter(
                            item => item.isActive && item.showOnHomePage
                        )
                    );
                }
            })
            .catch(error => console.error(error));

        fetch(`${API_BASE}/api/herocontent`)
            .then(response => {
                if (!response.ok) throw new Error('Hero API failed');
                return response.json();
            })
            .then(json => {
                if (mounted) {
                    setHeroContent(
                        json.data?.length ? json.data[0] : null
                    );
                }
            })
            .catch(error => console.error(error));

        fetch(`${API_BASE}/api/galleryalbums?activeOnly=true&limit=8`)
            .then(response => {
                if (!response.ok) throw new Error('Gallery API failed');
                return response.json();
            })
            .then(json => {
                if (mounted) {
                    setGalleryItems(json.data || []);
                }
            })
            .catch(() => {
                if (mounted) {
                    setGalleryError('Gallery is temporarily unavailable.');
                }
            })
            .finally(() => {
                if (mounted) setGalleryLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    const splitDate = (value) => {
        if (!value) return null;

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return null;

        return {
            day: date.getDate(),
            month: date.toLocaleDateString('en-GB', {
                month: 'short'
            }),
            year: date.getFullYear()
        };
    };

    const pillars = getPillars(heroContent?.pillars);
    const displayPillars = pillars.length ? pillars : DEFAULT_PILLARS;

    return (
        <>
            <Header />
            <Track />

            {/* HERO BANNER */}
            <section className="sjmc-hero">
                <div className="container">
                    <div className="row align-items-center gy-4">

                        <div className="col-lg-7">
                            <p className="sjmc-hero-eyebrow">
                                ★ WELCOME TO
                            </p>

                            <h1>SJMC</h1>

                            <p className="sjmc-hero-sub">
                                School of Journalism and Mass Communication
                            </p>

                            <p className="sjmc-hero-aku">
                                Aryabhatta Knowledge University, Patna
                            </p>

                            <div className="sjmc-hero-tags my-4">
                                {displayPillars.map((pillar, index) => (
                                    <React.Fragment key={index}>
                                        <span>{pillar}</span>
                                        {index < displayPillars.length - 1 && (
                                            <span className="sjmc-tag-divider">|</span>
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>

                            <div className="d-flex gap-3 flex-wrap">
                                <Link to="/About" className="sjmc-btn-orange">
                                    Explore SJMC
                                </Link>

                                <a
                                    href="https://adms.akubihar.ac.in/"
                                    target="_blank"
                                    rel="noreferrer"
                                    className="sjmc-btn-purple"
                                >
                                    Admissions
                                </a>
                            </div>
                        </div>

                        <div className="col-lg-5 sjmc-hero-media">
                            <img
                                src={
                                    heroContent?.campusImagePath
                                        ? `${API_BASE}${heroContent.campusImagePath}`
                                        : heroCampus
                                }
                                alt="SJMC campus"
                            />

                            <img
                                src={
                                    heroContent?.mediaStudioImagePath
                                        ? `${API_BASE}${heroContent.mediaStudioImagePath}`
                                        : heroMedia
                                }
                                alt="Media production at SJMC"
                                className="sjmc-hero-img-secondary"
                            />

                            <div className="sjmc-hero-badge">
                                <i className="fa fa-video-camera"></i>
                                <span>Media Production at SJMC</span>
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* HORIZONTAL QUICK ACCESS */}
            <section className="sjmc-section">
                <div className="container">
                    <div className="sjmc-quick-scroll row g-3">
                        {quickLinks.slice(0, 7).map(item => (
                            <div
                                className="col-6 col-md-3 col-lg"
                                key={item.id}
                            >
                                <Link
                                    to={item.linkUrl}
                                    className="sjmc-quick-card"
                                >
                                    <div className="sjmc-quick-icon">
                                        <i className={`fa ${item.icon}`}></i>
                                    </div>

                                    <h5>{item.title}</h5>
                                    {item.description && (
                                        <p>{item.description}</p>
                                    )}
                                </Link>
                            </div>
                        ))}

                        {quickLinks.length === 0 && (
                            <div className="col-12 text-center">
                                Quick links are currently unavailable.
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* HANDS-ON LEARNING SLIDER */}
            <section className="pb-4">
                <div className="container">
                    <ImageSlider />
                </div>
            </section>

            {/* ABOUT + LATEST NEWS */}
            <section className="sjmc-section">
                <div className="container">
                    <div className="row gy-4 align-items-start">

                        <div className="col-lg-7">
                            <div className="row align-items-center gy-3">

                                <div className="col-md-6">
                                    <h2 className="sjmc-section-title text-start">
                                        ★ About SJMC
                                    </h2>

                                    <div className="sjmc-about-text">
                                        {aboutItems.length > 0 ? (
                                            <>
                                                {aboutItems.slice(0, 1).map(item => (
                                                    <div key={item.id}>
                                                        {item.description && (
                                                            <div
                                                                dangerouslySetInnerHTML={{
                                                                    __html: item.description
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                ))}
                                            </>
                                        ) : (
                                            <p>
                                                School of Journalism and Mass
                                                Communication, Aryabhatta Knowledge
                                                University, Patna is committed to
                                                excellence in media education,
                                                research and professional training.
                                            </p>
                                        )}
                                    </div>

                                    <Link
                                        to="/About"
                                        className="sjmc-btn-orange mt-2"
                                    >
                                        Know More →
                                    </Link>
                                </div>

                                <div className="col-md-6 text-center">
                                    <img
                                        src={aboutImg}
                                        alt="SJMC activities"
                                        className="sjmc-about-img"
                                    />
                                </div>

                            </div>
                        </div>

                        <div className="col-lg-5">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="sjmc-section-title mb-0">
                                    ★ Latest News
                                </h2>

                                <Link
                                    to="/upcomingEvents"
                                    className="sjmc-viewall"
                                >
                                    View All →
                                </Link>
                            </div>

                            <div className="row g-2">
                                {newsItems.slice(0, 3).map(item => {
                                    const date = splitDate(
                                        item.publishDate || item.noticeDate
                                    );

                                    return (
                                        <div className="col-12" key={item.id}>
                                            <div className="sjmc-news-card sjmc-news-hover">
                                                <div className="d-flex align-items-center gap-3">

                                                    {date && (
                                                        <span className="sjmc-news-date-badge">
                                                            <span className="day">
                                                                {date.day}
                                                            </span>
                                                            <span className="month">
                                                                {date.month}
                                                            </span>
                                                        </span>
                                                    )}

                                                    <div>
                                                        <p className="sjmc-news-title mb-1">
                                                            {item.filePath ? (
                                                                <a
                                                                    href={`${API_BASE}${item.filePath}`}
                                                                    target="_blank"
                                                                    rel="noreferrer"
                                                                >
                                                                    {item.title}
                                                                </a>
                                                            ) : item.title}
                                                        </p>

                                                        {item.description && (
                                                            <p className="sjmc-news-desc mb-0">
                                                                {item.description}
                                                            </p>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}

                                {newsItems.length === 0 && (
                                    <div className="col-12">
                                        <p>No news available yet.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* OUR PROGRAMMES - FIVE CARDS */}
            <section className="sjmc-section sjmc-section-alt">
                <div className="container">
                    <h2 className="sjmc-section-title text-start">
                        ★ Our Programmes
                    </h2>

                    <p className="sjmc-section-sub text-start">
                        Academic Offerings at SJMC
                    </p>

                    <div className="row g-3">
                        {courses.slice(0, 5).map(course => (
                            <div
                                className="col-12 col-sm-6 col-md-4 col-xl"
                                key={course.id}
                            >
                                <div className="sjmc-programme-card sjmc-programme-hover">

                                    {course.imagePath && (
                                        <img
                                            src={`${API_BASE}${course.imagePath}`}
                                            alt={course.name}
                                            className="sjmc-programme-img"
                                        />
                                    )}

                                    <h5>{course.name}</h5>

                                    {course.duration && (
                                        <span className="sjmc-programme-tag">
                                            {course.duration}
                                        </span>
                                    )}

                                    {course.description && (
                                        <p className="sjmc-programme-desc">
                                            {course.description}
                                        </p>
                                    )}

                                    <a
                                        href="https://adms.akubihar.ac.in/"
                                        target="_blank"
                                        rel="noreferrer"
                                        className="sjmc-programme-btn"
                                    >
                                        View Details →
                                    </a>

                                </div>
                            </div>
                        ))}

                        {courses.length === 0 && (
                            <div className="col-12 text-center">
                                No programmes available.
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* STATISTICS - DATABASE DATA ONLY */}
            {siteStats.length > 0 && (
                <section className="sjmc-stats">
                    <div className="container">
                        <div className="row text-center gy-4">
                            {siteStats.slice(0, 5).map(stat => (
                                <div
                                    className="col-6 col-md"
                                    key={stat.id}
                                >
                                    <div className="sjmc-stat-icon">
                                        <i className={`fa ${stat.iconName}`}></i>
                                    </div>

                                    <div className="sjmc-stat-value">
                                        {stat.value}
                                    </div>

                                    <div className="sjmc-stat-label">
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* UPCOMING EVENTS + OUR GALLERY */}
            <section className="sjmc-section">
                <div className="container">
                    <div className="row gy-4">

                        {/* UPCOMING EVENTS */}
                        <div className="col-lg-5">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="sjmc-section-title mb-0">
                                    ★ Upcoming Events
                                </h2>

                                <Link
                                    to="/upcomingEvents"
                                    className="sjmc-viewall"
                                >
                                    View All →
                                </Link>
                            </div>

                            <div className="row g-2">
                                {events.slice(0, 2).map(event => {
                                    const date = splitDate(event.eventDate);

                                    return (
                                        <div className="col-12" key={event.id}>
                                            <div className="sjmc-event-item">

                                                {date && (
                                                    <div className="sjmc-event-date">
                                                        <div className="day">
                                                            {date.day}
                                                        </div>
                                                        <div className="month">
                                                            {date.month}
                                                        </div>
                                                    </div>
                                                )}

                                                <div>
                                                    <p className="sjmc-event-title">
                                                        {event.title}
                                                    </p>

                                                    <p className="sjmc-event-meta">
                                                        <i className="fa fa-map-marker me-1"></i>
                                                        {event.venue || 'SJMC, Aryabhatta Knowledge University, Patna'}
                                                    </p>
                                                </div>

                                            </div>
                                        </div>
                                    );
                                })}

                                {events.length === 0 && (
                                    <div className="col-12">
                                        <p>No upcoming events available.</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* OUR GALLERY */}
                        <div className="col-lg-7">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h2 className="sjmc-section-title mb-0">
                                    ★ Our Gallery
                                </h2>

                                <Link
                                    to="/Some_moments"
                                    className="sjmc-viewall"
                                >
                                    View All →
                                </Link>
                            </div>

                            {galleryLoading && (
                                <p>Loading gallery...</p>
                            )}

                            {galleryError && (
                                <p>{galleryError}</p>
                            )}

                            {!galleryLoading &&
                                !galleryError &&
                                galleryItems.length === 0 && (
                                    <p>No gallery albums available.</p>
                                )}

                            <div className="row g-2">
                                {galleryItems.slice(0, 4).map(item => (
                                    <div
                                        className="col-6 col-md-3"
                                        key={item.id}
                                    >
                                        <Link
                                            to="/Some_moments"
                                            className="sjmc-gallery-item"
                                        >
                                            <img
                                                src={`${API_BASE}${item.coverImagePath}`}
                                                alt={item.title || 'SJMC Gallery'}
                                                loading="lazy"
                                            />

                                            <span className="sjmc-gallery-caption">
                                                {item.title}
                                            </span>
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>
                </div>
            </section>

            {/* STUDENT LENS - FIVE CARDS */}
            <section className="sjmc-section">
                <div className="container">
                    <StudentLens limit={5} />
                </div>
            </section>

            <Footer />

            {/* FLOATING SOCIAL CONNECT + CLUB FORUM */}
            <VerticalButtons />

            <Home />
        </>
    );
};

export default MainContent;
