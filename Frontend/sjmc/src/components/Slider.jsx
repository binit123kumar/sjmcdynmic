
import { useEffect, useState } from 'react';
import { Slide } from 'react-slideshow-image';
import 'react-slideshow-image/dist/styles.css';
import { buildApiUrl } from '../utils/api';
import DatabaseImage from './DatabaseImage';

const learningFeatures = [
    { icon: 'fa-video-camera', label: 'Filmmaking' },
    { icon: 'fa-microphone', label: 'Broadcasting' },
    { icon: 'fa-pencil-square-o', label: 'Editing' },
    { icon: 'fa-wifi', label: 'Digital Media' }
];

function ImageSlider() {
    const [slides, setSlides] = useState([]);
    const [state, setState] = useState('loading');

    useEffect(() => {
        const controller = new AbortController();

        fetch(buildApiUrl('/api/slider?activeOnly=true'), {
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Unable to load slider.');
                }
                return response.json();
            })
            .then(response => {
                setSlides(response.data || []);
                setState('ready');
            })
            .catch(error => {
                if (error.name !== 'AbortError') {
                    setState('error');
                }
            });

        return () => controller.abort();
    }, []);

    if (state === 'loading') {
        return <div className="text-center py-4">Loading slider...</div>;
    }

    if (state === 'error') {
        return (
            <div className="text-center py-4">
                Hands-on Learning slider is temporarily unavailable.
            </div>
        );
    }

    if (!slides.length) {
        return (
            <div className="text-center py-4">
                No active slider images available.
            </div>
        );
    }

    return (
        <div className="sjmc-learning-slider">
            <Slide
                arrows={true}
                dots={true}
                duration={5000}
                transitionDuration={500}
                autoplay={true}
                infinite={true}
            >
                {slides.map(slide => (
                    <div key={slide.id} className="sjmc-learning-slide">
                        <div className="row g-0 align-items-stretch">

                            <div className="col-lg-7">
                                <DatabaseImage
                                    imagePath={slide.imagePath}
                                    alt={slide.title || 'Hands-on media learning at SJMC'}
                                    className="sjmc-learning-image"
                                />
                            </div>

                            <div className="col-lg-5">
                                <div className="sjmc-learning-panel">
                                    <h2>
                                        Hands-on Learning in
                                        <br />
                                        Media &amp; Communication
                                    </h2>

                                    <div className="sjmc-learning-underline"></div>

                                    <div className="sjmc-learning-features">
                                        {learningFeatures.map(feature => (
                                            <div
                                                className="sjmc-learning-feature"
                                                key={feature.label}
                                            >
                                                <i className={`fa ${feature.icon}`}></i>
                                                <span>{feature.label}</span>
                                            </div>
                                        ))}
                                    </div>

                                </div>
                            </div>

                        </div>
                    </div>
                ))}
            </Slide>
        </div>
    );
}

export default ImageSlider;
