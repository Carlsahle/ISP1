import EffectLineChart from "../../components/charts/EffectLineChart";
import EffectBarChart from "../../components/charts/EffectBarChart";
import { readForecast } from "@/lib/readForecast";
import { connection }  from "next/server";

export const instant = false; // Hanterar Next.js Instant Shell-prerendering 

export default async function Overview({params,}: {params:Promise<{companyId: string}>;}) {
    const{companyId} = await params;

    await connection();
    const companyData48h = await readForecast(companyId, "48h_20240311.csv", "48h_20240312.csv", true)
    

    const now = new Date();
    const totalMinutes = now.getHours()*60+now.getMinutes();
    const index = Math.min(Math.round(totalMinutes/15),95); // Tar värdet från csv-fil 1, index < 96
    const currentForecast = companyData48h[index];
    
    let powerPriceFactor = 0.5;
    if (4*6<=index && index<=4*11){
        powerPriceFactor=2;
    }
    else if(4*11<index && index<=4*19){
            powerPriceFactor=1;
        }
    
    return(
        <div className="dashboard-content">
            <h1>Vårt område</h1>
            
            <section className="data-cards">
                
                <section className="data-card">
                    <h2>Effektbehov</h2>
                    <p>Aktuellt effektbehov (48h prognos)</p>
                    <h3>{currentForecast.w90.toFixed(2)} kW</h3>
                </section>

                <section className="data-card">
                    <h2>Effektpris</h2>
                    <p>Aktuella effektpriset</p>
                    <h3>{Number(currentForecast.w90.toFixed(2))*powerPriceFactor} Kr</h3>
                </section>

                <section className="data-card">
                    <h2>Energiförbrukning</h2>
                    <p>Total förbrukning</p>
                    <h3>1200 kWh</h3>
                </section>

            </section>

            <section className="data-cards">
                <section className="data-card">
                    <h2> Effektbehov över tid </h2>
                    <EffectLineChart data48h={companyData48h} data14d={[]} currentTimeIndex={index} overview={true} />
                </section>
            </section>


        </div>
    );
}