import { Button, ButtonGroup, ButtonToolbar } from 'react-bootstrap';

function SpreadToggle({ options, selected, onSelect }) {
  return (
    <ButtonToolbar aria-label="Choose a spread" className="flex-center mb-4">
      <ButtonGroup>
        {options.map(({ id, label }) => (
          <Button variant="primary" key={id} aria-pressed={selected === id} onClick={() => onSelect(id)}>
            {label}
          </Button>
        ))}
      </ButtonGroup>
    </ButtonToolbar>
  );
}

export default SpreadToggle;
