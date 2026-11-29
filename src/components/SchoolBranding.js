import { useEffect, useState } from 'react';
import { getSupabaseClient } from '../supabase';
import { useSchool } from '../context/SchoolContext';

function SchoolBranding({ children }) {
  const { schoolId } = useSchool();
  const [logoUrl, setLogoUrl] = useState('');
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    if (!schoolId) return;

    let active = true;
    const loadBranding = async () => {
      try {
        const client = getSupabaseClient();
        const { data: files, error } = await client.storage
          .from('school-branding')
          .list(schoolId);
        if (error) {
          throw error;
        }

        const getUrl = (fileName) => client.storage
          .from('school-branding')
          .getPublicUrl(`${schoolId}/${fileName}`).data.publicUrl;
        const logo = files.find(file => file.name === 'logo.png');
        const slideUrls = files
          .filter(file => file.name.startsWith('slide'))
          .map(file => getUrl(file.name));

        if (active) {
          setLogoUrl(logo ? getUrl(logo.name) : '');
          setSlides(slideUrls);
          setCurrentSlide(0);
        }
      } catch (error) {
        console.error('Failed to load school branding from Supabase:', error);
        if (active) {
          setLogoUrl('');
          setSlides([]);
        }
      }
    };

    loadBranding();
    return () => {
      active = false;
    };
  }, [schoolId]);

  // Auto-rotate slides every 6 seconds
  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides]);

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* BACKGROUND SLIDESHOW (only if slides exist) */}
      {slides.length > 0 && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          zIndex: -1,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundImage: `url(${slides[currentSlide]})`,
          transition: 'background-image 1s ease-in-out',
          filter: 'brightness(0.4)' // darkens images so text remains readable
        }} />
      )}

      {/* FALLBACK BACKGROUND (if no slides) – your professional blue/grey */}
      {slides.length === 0 && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          zIndex: -1,
          background: '#f0f4f8'
        }} />
      )}

      {/* LOGO (top‑left of header) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '15px',
        marginBottom: '20px'
      }}>
        {logoUrl ? (
          <img 
            src={logoUrl} 
            alt="School Logo" 
            style={{ height: '60px', borderRadius: '8px', background: 'white', padding: '4px' }}
          />
        ) : (
          <div style={{ height: '60px', width: '60px', background: '#e2e8f0', borderRadius: '8px' }} />
        )}
        {children}
      </div>
    </div>
  );
}

export default SchoolBranding;