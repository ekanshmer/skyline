import { useEffect, useState } from 'react';
import { clientConfig, type FlatType, type FlatUnit } from './config/clientConfig';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { BuildingExplorerSection } from './components/BuildingExplorerSection';
import { FloorPlansSection } from './components/FloorPlansSection';
import { RoomTourSection } from './components/RoomTourSection';
import { AmenitiesSection } from './components/AmenitiesSection';
import { LocationAndEnquirySection } from './components/LocationAndEnquirySection';
import { Footer } from './components/Footer';

export default function App() {
  // Default to a prominent available upper-floor corner flat so the flat panel is rich on arrival
  const defaultFlat =
    clientConfig.building.flats.find((f) => f.flatNumber === '801') ??
    clientConfig.building.flats[0];

  const [selectedFlatId, setSelectedFlatId] = useState<string>(defaultFlat.id);
  const [enquiryPrefillFlat, setEnquiryPrefillFlat] = useState<string | undefined>(undefined);
  const [enquiryPrefillType, setEnquiryPrefillType] = useState<FlatType | 'Undecided' | undefined>(
    undefined,
  );

  // Apply reusable clientConfig color palette to CSS custom properties
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-canvas', clientConfig.theme.canvas);
    root.style.setProperty('--color-surface', clientConfig.theme.surface);
    root.style.setProperty('--color-surface-alt', clientConfig.theme.surfaceAlt);
    root.style.setProperty('--color-charcoal', clientConfig.theme.charcoal);
    root.style.setProperty('--color-charcoal-soft', clientConfig.theme.charcoalSoft);
    root.style.setProperty('--color-ink-muted', clientConfig.theme.inkMuted);
    root.style.setProperty('--color-gold', clientConfig.theme.gold);
    root.style.setProperty('--color-gold-dark', clientConfig.theme.goldDark);
    root.style.setProperty('--color-available', clientConfig.theme.available);
    root.style.setProperty('--color-sold', clientConfig.theme.sold);
  }, []);

  const scrollToEnquiry = () => {
    const el = document.getElementById('enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleEnquireFlat = (flat: FlatUnit) => {
    setEnquiryPrefillFlat(flat.flatNumber);
    setEnquiryPrefillType(flat.type);
    scrollToEnquiry();
  };

  const handleSelectPlanEnquiry = (planType: FlatType) => {
    setEnquiryPrefillFlat('');
    setEnquiryPrefillType(planType);
    scrollToEnquiry();
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#1C1B19]">
      <Navbar config={clientConfig} />
      <main>
        <HeroSection config={clientConfig} />
        <BuildingExplorerSection
          config={clientConfig}
          selectedFlatId={selectedFlatId}
          onSelectFlat={setSelectedFlatId}
          onEnquireFlat={handleEnquireFlat}
        />
        <FloorPlansSection
          config={clientConfig}
          onSelectPlanEnquiry={handleSelectPlanEnquiry}
        />
        <RoomTourSection config={clientConfig} />
        <AmenitiesSection config={clientConfig} />
        <LocationAndEnquirySection
          config={clientConfig}
          prefillFlatNumber={enquiryPrefillFlat}
          prefillType={enquiryPrefillType}
        />
      </main>
      <Footer config={clientConfig} />
    </div>
  );
}
