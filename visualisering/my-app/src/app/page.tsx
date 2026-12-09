import Link from 'next/link';
import Image from 'next/image';
import './globals.css';

const groupMembers = [
  'Bilal Akcan',
  'Carl Sahle',
  'Gabriel Belakovski',
  'Gustav Nyberg',
  'Lukas Lundgren',
  'Mohamed Hamid Jimie',
];

export default function LandingPage() {
  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="landing-brand">
          <span className="landing-logo">Grupp 19</span>
        </div>

        <div>
          <Link href="/login" className="btn-primary">
            Logga in
          </Link>
        </div>
      </header>

      <main className="landing-main">
        <div className="group-members-bar">
          <span className="group-members-label">Medlemmar:</span>
          {groupMembers.map((name, index) => (
            <span key={name} className="group-member-item">
              <span className="group-member-name">{name}</span>
              {index < groupMembers.length - 1 && (
                <span className="group-member-separator">•</span>
              )}
            </span>
          ))}
        </div>

        <div className="hero-grid">
          <div className="landing-hero">
            <h1>Effektprognos för industriområden</h1>

            <p>
              Ett verktyg framtaget inom projektet för Innovatum Science Park med
              fokus på Vårgårda industriområde. Plattformen prognostiserar och
              visualiserar effektbehov (kW) i 15-minutersintervall med 14 dagars
              samt 48 timmars framförhållning. Syftet är att hjälpa enskilda
              företag och industriområdet som helhet att planera produktionen,
              undvika kapacitetstoppar och minska elkostnaderna.
            </p>
          </div>

          <div className="partner-column">
            <div className="partner-card">
              <span className="partner-label">I samarbete med</span>

              <div className="partner-logos">
                <div className="partner-logo-slot">
                  <Image
                    src="/chalmers.jpg"
                    alt="Chalmers tekniska högskola"
                    width={240}
                    height={240}
                    className="partner-logo-chalmers"
                    priority
                  />
                </div>

                <div className="partner-divider" />

                <div className="partner-logo-slot">
                  <Image
                    src="/flexel.png"
                    alt="Flexel"
                    width={260}
                    height={140}
                    className="partner-logo-flexel"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="landing-section-wrapper">
          <h2 className="section-title">Om Vårgårda industriområde</h2>
          <p>
            Vårgårda industriområde är ett växande kluster med tillverkande
            industrier som ställer om från fossila bränslen till el. När flera
            verksamheter i samma område elektrifierar sin produktion samtidigt
            ökar belastningen på det lokala elnätet, vilket skapar risk för
            kapacitetsbrist under vissa timmar och kvartar på dygnet.
          </p>
          <p>
            I ett typiskt område med mellan 4 och 50 samlokaliserade företag
            blir det sammanlagda effektuttaget (kW) avgörande framför den totala
            energiförbrukningen (kWh). Genom att betrakta området som en
            gemensam helhet kan företagen samordna sitt effektuttag och hålla sig
            under elnätets kapacitetsgräns.
          </p>
        </div>

        <div className="landing-section-wrapper">
          <h2 className="section-title">Så fungerar verktyget</h2>
          <div className="data-cards">
            <div className="data-card">
              <h2>14 dagars prognos</h2>
              <p>
                Ger en översikt baserad på planerad ordervolym och
                materialbeställningar för att tidigt identifiera kommande
                effektbehov.
              </p>
            </div>

            <div className="data-card">
              <h2>48 timmars detaljplanering</h2>
              <p>
                Justerar prognosen inför produktionsdag med hänsyn till
                väderprognoser och aktuella elpriser i 15-minutersintervall.
              </p>
            </div>

            <div className="data-card">
              <h2>Flexibilitet och samverkan</h2>
              <p>
                Gör det möjligt att simulera omfördelning av produktionsskift
                (±15 % per timme) mellan företag för att kapa gemensamma
                effekttoppar.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="landing-footer">
        <div>© 2026 Grupp 19</div>
      </footer>
    </div>
  );
}