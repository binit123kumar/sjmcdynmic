
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildApiUrl } from '../utils/api';
import './sjmc-theme.css';
import DatabaseImage from './DatabaseImage';

const Footer = () => {
    const [settings, setSettings] = useState(null);
    const [courses, setCourses] = useState([]);
    const [coursesLoading, setCoursesLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        const loadFooterData = async () => {
            try {
                const response = await fetch(
                    buildApiUrl('/api/settings'),
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error('Unable to load site settings');
                }

                const result = await response.json();
                setSettings(result.data || null);
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Footer settings error:', error);
                }
            }
        };

        const loadCourses = async () => {
            try {
                const response = await fetch(
                    buildApiUrl('/api/courses?activeOnly=true'),
                    { signal: controller.signal }
                );

                if (!response.ok) {
                    throw new Error('Unable to load courses');
                }

                const result = await response.json();

                const courseData = Array.isArray(result.data)
                    ? result.data
                    : [];

                const activeCourses = courseData
                    .filter(course => course && course.id && course.isActive !== false)
                    .sort((a, b) =>
                        (a.displayOrder || 0) - (b.displayOrder || 0)
                    );

                if (!controller.signal.aborted) {
                    setCourses(activeCourses);
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('Footer courses error:', error);
                    setCourses([]);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setCoursesLoading(false);
                }
            }
        };

        loadFooterData();
        loadCourses();

        return () => controller.abort();
    }, []);

    return (
        <footer className="sjmc-footer">

            <div className="container">
                <div className="row gy-4">

                    {/* Branding and contact */}
                    <div className="col-12 col-md-4">

                        {settings?.logoPath && (
                            <DatabaseImage
                                imagePath={settings.logoPath}
                                alt={settings.siteName || 'University Logo'}
                                style={{
                                    height: '64px',
                                    width: 'auto',
                                    marginBottom: '12px'
                                }}
                            />
                        )}

                        <div className="sjmc-footer-brand">SJMC</div>

                        <div>
                            School of Journalism and Mass Communication
                        </div>

                        <div>
                            Aryabhatta Knowledge University, Patna, Bihar
                        </div>

                        {settings?.phone && (
                            <div className="mt-2">
                                <i className="fa fa-phone me-2"></i>
                                {settings.phone}
                            </div>
                        )}

                        {settings?.email && (
                            <div>
                                <i className="fa fa-envelope me-2"></i>
                                {settings.email}
                            </div>
                        )}

                        {settings?.address && (
                            <div>
                                <i className="fa fa-map-marker me-2"></i>
                                {settings.address}
                            </div>
                        )}

                        <div className="mt-3">

                            {settings?.facebook && (
                                <a
                                    href={settings.facebook}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: 'inline-block',
                                        marginRight: '14px'
                                    }}
                                    aria-label="Facebook"
                                >
                                    <i className="fa fa-facebook fa-lg"></i>
                                </a>
                            )}

                            {settings?.twitter && (
                                <a
                                    href={settings.twitter}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: 'inline-block',
                                        marginRight: '14px'
                                    }}
                                    aria-label="Twitter"
                                >
                                    <i className="fa fa-twitter fa-lg"></i>
                                </a>
                            )}

                            {settings?.instagram && (
                                <a
                                    href={settings.instagram}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                        display: 'inline-block',
                                        marginRight: '14px'
                                    }}
                                    aria-label="Instagram"
                                >
                                    <i className="fa fa-instagram fa-lg"></i>
                                </a>
                            )}

                            {settings?.youTube && (
                                <a
                                    href={settings.youTube}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label="YouTube"
                                >
                                    <i className="fa fa-youtube fa-lg"></i>
                                </a>
                            )}

                        </div>
                    </div>

                    {/* Quick links */}
                    <div className="col-6 col-md-2">

                        <h5>Quick Links</h5>

                        <Link to="/About">About SJMC</Link>
                        <Link to="/Some_moments">Our Gallery</Link>
                        <Link to="/upcomingEvents">Upcoming Events</Link>
                        <Link to="/Media_Center">Media Center</Link>
                        <Link to="/page38">Aryabhatta Times</Link>
                        <Link to="/Careers">Careers</Link>

                    </div>

                    {/* Student links */}
                    <div className="col-6 col-md-2">

                        <h5>Students</h5>

                        <Link to="/Student_activities">
                            Student Activities
                        </Link>

                        <Link to="/Library">Library</Link>
                        <Link to="/page14">eResources</Link>

                        <a
                            href="https://akubihar.ac.in"
                            target="_blank"
                            rel="noreferrer"
                        >
                            AKU Portal
                        </a>

                        <a
                            href="https://akubihar.ac.in/Alumni/alumniHome.aspx"
                            target="_blank"
                            rel="noreferrer"
                        >
                            Alumni
                        </a>

                    </div>

                    {/* Dynamic Academic links */}
                    <div className="col-12 col-md-4">

                        <h5>Academics</h5>

                        <div className="row">

                            <div className="col-12">

                                {coursesLoading ? (
                                    <p>Loading Courses...</p>
                                ) : courses.length > 0 ? (

                                    courses.map(course => (
                                        <Link
                                            key={course.id}
                                            to={`/MA/${course.id}`}
                                        >
                                            {course.name}
                                        </Link>
                                    ))

                                ) : (
                                    <p>
                                        Courses are currently unavailable.
                                    </p>
                                )}

                            </div>

                            <div className="col-12 mt-3">

                                <Link to="/AdvisoryCommittee">
                                    Academic Advisory Committee
                                </Link>

                                <Link to="/board-of-studies">
                                    Board of Studies
                                </Link>

                                <Link to="/Faculty">Faculty</Link>

                                <Link to="/Staff">Staff</Link>

                                <Link to="/admin/login">
                                    Admin Login
                                </Link>

                            </div>

                        </div>

                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3598.37951544783!2d85.1323539!3d25.5923023!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39ed58702e5ae787%3A0x6c55883d32ec4db4!2sAryabhatta%20Knowledge%20University!5e0!3m2!1sen!2sin!4v1714559725531!5m2!1sen!2sin"
                            width="100%"
                            height="180"
                            allowFullScreen
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Aryabhatta Knowledge University - Patna"
                            className="mt-3 rounded-3"
                        ></iframe>

                    </div>

                </div>
            </div>

            {/* Footer copyright */}
            <div className="sjmc-footer-bottom text-center">

                © {new Date().getFullYear()} School of Journalism and
                Mass Communication, Aryabhatta Knowledge University,
                Patna. All rights reserved.

            </div>

        </footer>
    );
};

export default Footer;
