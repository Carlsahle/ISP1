import EffectLineChart from "../../components/charts/EffectLineChart";
import { readForecast } from "@/lib/readForecast";
import { connection }  from "next/server";

export const instant = false; // Hanterar Next.js Instant Shell-prerendering 

export function generateStaticParams() {
  return [
    { companyId: "foretag1" },
    { companyId: "foretag2" },
    { companyId: "foretag3" },
    { companyId: "foretag4" },
  ];
}

const COMPANY_NAMES: Record<string, string> = {
  foretag1: "Företag 1",
  foretag2: "Företag 2",
  foretag3: "Företag 3",
  foretag4: "Företag 4",
};

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  await connection(); // Slutar med prerendering för att undivka fel med Date()

  const companyData48h = await readForecast(companyId, "48h_20240311.csv", "48h_20240312.csv", false)
  const companyName = COMPANY_NAMES[companyId] || companyId;
    
  const now = new Date();
  const totalMinutes = now.getHours()*60 + now.getMinutes();
  const index = Math.min(Math.round(totalMinutes/15),95); // Tar värdet från csv-fil 1, index < 96
  const currentForecast = companyData48h[index];
  let powerPriceFactor = 0.5;
      if (4*6<=index && index<=4*11){
        powerPriceFactor=2;
    }
    else if(4*11<index && index<=4*19){
            powerPriceFactor=1;
        }

  return (
    <div className="dashboard-content">
      <h1>Mitt företag – {companyName} ({companyId})</h1>
      <section className="data-cards">
        <section className="data-card">
          <h2>Effektbehov</h2>
          <p>Aktuellt effektbehov (48h prognos)</p>
          <h3>{currentForecast.w90.toFixed(2)} kW</h3>
          <h4>
            Prislista(faktor per kW): 
            <br />
            2kr 06:00-11:00
            <br />
            1kr 11:00-19:00
            <br />
            0.5kr 19.00-06:00
          </h4>
        </section>

        <section className="data-card">
            <h2>Effektpris</h2>
            <p>Aktuella effektpriset</p>
            <h3>{Number(currentForecast.w90.toFixed(2))*powerPriceFactor} Kr</h3>
        </section>

        <section className="data-card">
          <h2>Energiförbrukning</h2>
          <p>Total förbrukning</p>
          <h3>Siffra</h3>
        </section>
      </section>

      <section className="data-cards">
        <section className="data-card" >
          <EffectLineChart data48h={companyData48h} data14d={[]} currentTimeIndex={index} overview={false} />
        </section>
      </section>
    </div>
  );
}
