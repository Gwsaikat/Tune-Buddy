import { Bus, TrainFront, TramFront, Plane, MapPin } from 'lucide-react';

/**
 * Intelligent Transit Environment Detector
 * Evaluates coordinates, speed, and active route codes to determine physical transit context.
 */
export function detectTransitContext({ pos, speed, journeyCode, selectedMode }) {
  // If user has explicitly boarded a vehicle code, that takes precedence
  if (journeyCode) {
    const code = journeyCode.toLowerCase();
    if (code.includes('bus') || code.includes('volvo') || code.includes('wb-') || code.includes('dl-')) {
      return {
        mode: 'bus',
        title: 'Auto-detected: On Bus / Road',
        badge: 'Bus / Cab',
        suggestedRadius: 20,
        icon: Bus,
      };
    }
    if (code.includes('metro') || code.includes('line') || code.includes('station')) {
      return {
        mode: 'metro',
        title: 'Auto-detected: In Metro Line',
        badge: 'Metro',
        suggestedRadius: 50,
        icon: TramFront,
      };
    }
    if (code.includes('flight') || code.includes('6e') || code.includes('ai') || code.includes('terminal')) {
      return {
        mode: 'flight',
        title: 'Auto-detected: In Airport / Terminal',
        badge: 'Flight / Airport',
        suggestedRadius: 100,
        icon: Plane,
      };
    }
    return {
      mode: 'train',
      title: 'Auto-detected: In Train / Coach',
      badge: 'Train Coach',
      suggestedRadius: 50,
      icon: TrainFront,
    };
  }

  // Speed-based heuristics (speed is in m/s from Geolocation)
  if (speed != null && Number.isFinite(speed)) {
    const kmh = speed * 3.6;
    if (kmh > 45 && kmh < 130) {
      return {
        mode: 'train',
        title: `Auto-detected: High-Speed Transit (${Math.round(kmh)} km/h)`,
        badge: 'Train / Express',
        suggestedRadius: 50,
        icon: TrainFront,
      };
    }
    if (kmh >= 15 && kmh <= 45) {
      return {
        mode: 'bus',
        title: `Auto-detected: Road Commute (${Math.round(kmh)} km/h)`,
        badge: 'Bus / Cab',
        suggestedRadius: 20,
        icon: Bus,
      };
    }
  }

  // Location-based fallback heuristics (near Howrah / Railway junction)
  if (pos && pos.lat && pos.lng) {
    const distToHowrah = Math.hypot(pos.lat - 22.5839, pos.lng - 88.3428);
    if (distToHowrah < 0.01) {
      return {
        mode: 'train',
        title: 'Auto-detected: Howrah Railway Terminal',
        badge: 'Train Station',
        suggestedRadius: 50,
        icon: TrainFront,
      };
    }
  }

  // Default context
  return {
    mode: selectedMode || 'train',
    title: 'Auto-detected: In Transit / Station',
    badge: 'Station / Transit',
    suggestedRadius: 50,
    icon: TrainFront,
  };
}
