import { useContext } from 'react';
import { SavedLocationsContext } from '@/features/saved-locations';
import { ContentSection } from '@/shared/ui';
import { SavedLocationItem } from '../SavedLocationItem';
import './SavedLocationsWidget.css';

export function SavedLocationsWidget() {
  const savedLocations = useContext(SavedLocationsContext);
  if (savedLocations === null) {
    throw new Error('SavedLocationsWidget must be rendered inside SavedLocationsProvider.');
  }

  return (
    <ContentSection title="Saved locations">
      {savedLocations.persistenceWarning !== null && (
        <p className="saved-locations-widget__warning" role="alert">
          {savedLocations.persistenceWarning}
        </p>
      )}
      {savedLocations.locations.length === 0 ? (
        <p className="saved-locations-widget__empty">No saved locations yet.</p>
      ) : (
        <ul className="saved-locations-widget__list">
          {savedLocations.locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} />
          ))}
        </ul>
      )}
    </ContentSection>
  );
}
