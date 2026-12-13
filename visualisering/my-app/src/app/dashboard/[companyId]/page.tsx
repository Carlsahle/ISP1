export default function Dashboard() {
  return (
    <div className="dashboard-content">
      <h1>Vårgårda industriområde</h1>
      <p className="dashboard-lead">
        Samlad information om elanvändning och kostnadsbesparingar i Vårgårda industriområde. Området har ett bra läge med nära till både E20 och Västra stambanan.
      </p>

      <div className="data-cards dashboard-cards-row">
        <div className="data-card">
          <h4>Översikt</h4>
          <p className="card-copy">
            Visar den totala elanvändningen för hela industriområdet just nu samt prognosen för elanvändningen framöver.
          </p>
        </div>

        <div className="data-card">
          <h4>Mitt företag</h4>
          <p className="card-copy">
            Visar siffrorna för det valda företaget: aktuell elanvändning, elpriser under dagen, motsvarande koldioxidutsläpp och kostnadsbesparingen från optimeringen.
          </p>
        </div>
      </div>

      <div className="data-cards dashboard-cards-row">
        <div className="data-card">
          <h4>Vad betyder begreppen?</h4>
          <div className="definition-list">
            <div>
              <strong className="definition-term">Effektbehov (kW)</strong>
              <p>Hur mycket el som används i ett visst ögonblick.</p>
            </div>
            <hr />
            <div>
              <strong className="definition-term">Energiförbrukning (kWh)</strong>
              <p>Den totala mängden el som används under hela dagen.</p>
            </div>
            <hr />
            <div>
              <strong className="definition-term">Effektpriser (kr/kW)</strong>
              <p>
                Kostnaden för att använda mycket el samtidigt. Priset är högst på morgonen (06:00–11:00) och lägst på kvällen och natten (19:00–06:00).
              </p>
            </div>
            <hr />
            <div>
              <strong className="definition-term">Optimering</strong>
              <p>
                Att jämna ut elanvändningen och flytta den från dyrare timmar till billigare timmar. Den totala elanvändningen är oförändrad, men kostnaden blir lägre.
              </p>
            </div>
          </div>
        </div>

        <div className="data-card">
          <h4>Så läses grafen</h4>
          <p className="card-copy">
            Ovanför grafen går det att välja antal timmar och tidsintervall, och uppe till höger går det att klicka på kurvorna för att filtrera vilka linjer som visas. Linjerna i grafen visar följande:
          </p>
          <div className="definition-list">
            <div className="legend-row">
              <span className="legend-swatch legend-swatch-expected" />
              <div>
                <strong className="legend-title">Förväntad effekt</strong>
                <p>Hur mycket el som väntas gå åt utan optimering.</p>
              </div>
            </div>
            <hr />
            <div className="legend-row">
              <span className="legend-swatch legend-swatch-optimized" />
              <div>
                <strong className="legend-title">Optimerad effektanvändning</strong>
                <p>Hur elanvändningen ser ut när topparna jämnas ut för att sänka kostnaden.</p>
              </div>
            </div>
            <hr />
            <div className="legend-row">
              <span className="legend-swatch legend-swatch-upper" />
              <div>
                <strong className="legend-title">Övre prognos (90 %)</strong>
                <p>En övre gräns som visar hur hög elanvändningen som mest beräknas bli.</p>
              </div>
            </div>
            <hr />
            <div className="legend-row">
              <span className="legend-swatch legend-swatch-now" />
              <div>
                <strong className="legend-title">Aktuell tid</strong>
                <p>Markerar tidpunkten nu. Till vänster visas historiskt utfall och till höger visas prognosen framåt.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}