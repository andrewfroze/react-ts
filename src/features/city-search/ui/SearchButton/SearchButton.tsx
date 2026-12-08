import { Button } from '@/shared/ui';
import './SearchButton.css';

export function SearchButton() {
  return (
    <Button className="search-button" type="submit" aria-label="Search">
      Search
    </Button>
  );
}
