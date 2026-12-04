import React from 'react';

const NAVY = '#0d1b2a';
const ORANGE = '#e8590c';

const cardStyle = {
  background: '#fff',
  borderRadius: '16px',
  padding: '24px',
  boxShadow: '0 6px 24px rgba(13, 27, 42, 0.10)',
  height: '100%',
};

const iconStyle = {
  width: '48px',
  height: '48px',
  borderRadius: '50%',
  background: ORANGE,
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '20px',
  marginBottom: '12px',
};

const items = [
  { icon: 'fa-phone', title: 'Reception', text: '0612-2952742', href: 'tel:06122952742' },
  { icon: 'fa-mobile', title: 'Phone', text: '+91 9241027682', href: 'tel:+919241027682' },
  { icon: 'fa-envelope', title: 'Email', text: 'sjmcpatna@gmail.com', href: 'mailto:sjmcpatna@gmail.com' },
  {
    icon: 'fa-map-marker',
    title: 'Address',
    text: 'Aryabhatta Knowledge University Campus, Mithapur, Patna, Bihar (India)',
  },
];

function Contact() {
  return (
    <>
      <div style={{ background: NAVY, color: '#fff', padding: '48px 16px', textAlign: 'center' }}>
        <h1 style={{ fontWeight: 800, marginBottom: 8 }}>Contact Us</h1>
        <p style={{ margin: 0, opacity: 0.85 }}>
          School of Journalism and Mass Communication (SJMC), Aryabhatta Knowledge University, Patna
        </p>
      </div>

      <div className="container" style={{ padding: '40px 16px' }}>
        <div className="row g-4">
          {items.map((item) => (
            <div className="col-12 col-md-6 col-lg-3" key={item.title}>
              <div style={cardStyle}>
                <div style={iconStyle}>
                  <i className={`fa ${item.icon}`} aria-hidden="true" />
                </div>
                <h5 style={{ color: NAVY, fontWeight: 700 }}>{item.title}</h5>
                {item.href ? (
                  <a href={item.href} style={{ color: '#333', textDecoration: 'none', wordBreak: 'break-word' }}>
                    {item.text}
                  </a>
                ) : (
                  <p style={{ margin: 0, color: '#333' }}>{item.text}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div style={{ ...cardStyle, marginTop: 32, padding: 12 }}>
          <iframe
            title="SJMC Location"
            src="https://www.google.com/maps?q=Aryabhatta+Knowledge+University+Patna&output=embed"
            width="100%"
            height="420"
            style={{ border: 0, borderRadius: 12 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <a
              href="https://www.google.com/maps/search/?api=1&query=Aryabhatta+Knowledge+University+Patna"
              target="_blank"
              rel="noreferrer"
              style={{
                background: ORANGE,
                color: '#fff',
                padding: '10px 24px',
                borderRadius: 999,
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

export default Contact;