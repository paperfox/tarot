import { useState, useSyncExternalStore } from 'react';
import CardTarot from './CardTarot';
import SpreadToggle from './SpreadToggle';

const layouts = [
  {
    id: 'three',
    label: 'Three Card',
    heading: 'Three Card Draw',
    titles: ['Past', 'Present', 'Future'],
    deckName: 'Tarot Deck',
    className: 'three-card-spread'
  },
  {
    id: 'four',
    label: 'Four Card',
    heading: 'Four Card Draw',
    // draw order: top, left, bottom, right
    titles: ['Situation', 'Challenge', 'Advice', 'Outcome'],
    deckName: 'Four Card Tarot Deck',
    className: 'four-card-spread'
  },
  {
    id: 'celtic',
    label: 'Celtic Cross',
    heading: 'Celtic Cross Draw',
    // positions 7-10 form the staff, dealt bottom to top
    titles: [
      'Present',
      'Challenge',
      'Foundation',
      'Recent Past',
      'Goal',
      'Near Future',
      'Self',
      'Environment',
      'Hopes and Fears',
      'Outcome'
    ],
    deckName: 'Celtic Cross Tarot Deck',
    className: 'celtic-cross-spread',
    wideOnly: true
  }
];

const narrowQuery = '(max-width: 989.98px)';
// matchMedia is missing in jsdom
const getIsNarrow = () => window.matchMedia?.(narrowQuery).matches ?? false;
const subscribeToWidth = (onChange) => {
  const query = window.matchMedia?.(narrowQuery);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
};

function Spread({ tarotContent, titles, deckName, className }) {
  const [drawnCards, setDrawnCards] = useState([]);
  const [animateCard, setAnimateCard] = useState('');
  const [deck, setDeck] = useState([...tarotContent]);

  const counter = drawnCards.length;
  const isComplete = counter === titles.length;
  const deckLabel = counter === 0 ? '' : counter >= titles.length - 1 ? 'final ' : 'another ';

  const handleClick = () => {
    if (isComplete) return;

    const randomInt = Math.floor(Math.random() * deck.length);
    const randomBinary = Math.floor(Math.random() * 2) + 1;

    setDrawnCards([...drawnCards, { reverseCard: '_' + randomBinary, tarotText: deck[randomInt] }]);
    setDeck(deck.filter((_, index) => index !== randomInt));

    setAnimateCard(`draw-animation-${counter}`);
    setTimeout(() => {
      setAnimateCard('draw-animation-time');
    }, 500);
  };

  const handleClickReset = () => {
    setDrawnCards([]);
    setAnimateCard('');
    setDeck([...tarotContent]);
  };

  return (
    <div className={`card-spread ${className}`}>
      <div className="spread-deck flex-center mb-1-half">
        <button
          className="tarot-deck"
          onClick={handleClick}
          aria-live="polite"
          aria-label={`Draw ${deckLabel}card from ${deckName}`}
          disabled={isComplete}
        >
          <div className="build-deck">
            <p>Draw a Card</p>
            {Array.from({ length: 5 }, (_, i) => (
              <img src="/images/cards/back.svg" key={i} className="deck-card-stack" alt="" />
            ))}
            <img src="/images/cards/back.svg" className={`deck-card-stack draw-card-top ${animateCard}`} alt="" />
          </div>
        </button>
      </div>
      {counter > 0 && (
        <div className="spread-grid mb-1-half">
          {titles.map((title, index) => {
            const card = drawnCards[index];
            return (
              <div className={`spread-slot slot-${index + 1}`} key={title}>
                {card && (
                  <CardTarot
                    layoutTitles={title}
                    key={card.tarotText.cardValue}
                    dataImg={card.tarotText.cardValue}
                    dataContent={card.tarotText}
                    reverseCard={card.reverseCard}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <button className="spread-reset btn-primary mb-1-half" onClick={handleClickReset}>
        Reset
      </button>
    </div>
  );
}

function CardDeck({ tarotContent }) {
  const [selected, setSelected] = useState('three');
  const isNarrow = useSyncExternalStore(subscribeToWidth, getIsNarrow);
  const options = layouts.map((layout) => ({ ...layout, disabled: isNarrow && layout.wideOnly }));
  // falls back without changing the selection, so widening the screen restores it
  const active = options.find(({ id, disabled }) => id === selected && !disabled) ?? options[0];

  return (
    <div className="container text-center">
      <h1>{active.heading}</h1>
      <SpreadToggle options={options} selected={active.id} onSelect={setSelected} />
      {/* Hidden rather than unmounted so each reading survives switching */}
      {layouts.map(({ id, titles, deckName, className }) => (
        <div className="spread-panel" key={id} hidden={active.id !== id}>
          <Spread tarotContent={tarotContent} titles={titles} deckName={deckName} className={className} />
        </div>
      ))}
    </div>
  );
}

export default CardDeck;
