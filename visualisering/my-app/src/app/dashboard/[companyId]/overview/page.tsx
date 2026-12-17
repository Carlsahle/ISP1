import EffectLineChart from "../../components/charts/EffectLineChart";
import { readForecast } from "@/lib/readForecast";
import { connection }  from "next/server";
import { readOptimization } from "@/lib/readOptimization";
import { Measurment } from "@/lib/types";

export const instant = false; // Hanterar Next.js Instant Shell-prerendering 

export default async function Overview({params,}: {params:Promise<{companyId: string}>;}) {
    const{companyId} = await params;
    await connection();
    
    const d14 = [
      "14d_20261218.csv",
      "14d_20261219.csv",
      "14d_20261220.csv",
      "14d_20261221.csv",
      "14d_20261222.csv",
      "14d_20261223.csv",
      "14d_20261224.csv",
      "14d_20261225.csv",
      "14d_20261226.csv",
      "14d_20261227.csv",
      "14d_20261228.csv",
      "14d_20261229.csv",
      "14d_20261230.csv",
      "14d_20261231.csv",
    ]; 
    
    const h48 = [
      "48h_20261218.csv", 
      "48h_20261219.csv"
    ];

    const Data48h = await readForecast(companyId, h48, "48h", true);
    const Data48hOptimized = await readOptimization(companyId, h48, "48h", true);
    const Data14d = await readForecast(companyId, d14, "14d", true);
    const Data14dOptimized = await readOptimization(companyId, d14, "14d", true);

    const companyData48h: Measurment[] = [];
    const companyData14d: Measurment[] = [];
  
    for(let i = 0; i<Data14d.length; i++){
      companyData14d.push({
        ... Data14d[i],
        optimized_data: Data14dOptimized[i].opt_power
      })
  
      if(i<Data48h.length){
        companyData48h.push({
            ... Data48h[i],
            optimized_data: Data48hOptimized[i].opt_power
        })
      }  
    }

    const now = new Date();
    const totalMinutes = now.getHours()*60+now.getMinutes();
    const index = Math.min(Math.round(totalMinutes/15),95); // Tar värdet från csv-fil 1, index < 96
    const currentPower = Data48h[index].power;
    const currentEnergyCost = Data14dOptimized[index].price_energy_quarter;
    const totalEnergyConsumption = Data48hOptimized[index].price_energy_day;
    const totalCO_2=Data48hOptimized[index].co2_day;
    const totalSavings=Data48hOptimized[index].price_energy_day_before-Data48hOptimized[index].price_energy_day_after


    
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
                    <p>Aktuellt effektbehov</p>
                    <h3>{currentPower.toFixed(2)} kW</h3>
                </section>

                <section className="data-card">
                    <h2>Effektpriser idag</h2>
                    
                    <div className="price-list">
                        <div>
                            <h4>2 kr/kW</h4>
                            <p>06:00–11:00</p>
                        </div>
                    
                        <div>
                            <h4>1 kr/kW</h4>
                            <p>11:00–19:00</p>
                        </div>
                    
                        <div>
                            <h4>0,5 kr/kW</h4>
                            <p>19:00–06:00</p>
                        </div>
                    </div>
                </section>


                <section className="data-card">
                    <h2>Effektkostnad</h2>
                    <p>Aktuella effektkostnaden</p>
                    <h3>{(currentPower*powerPriceFactor).toFixed(2)} Kr</h3>
                </section>

                <section className="data-card">
                    <h2>Energipriset</h2>
                    <p>Aktuell energipriset ex moms</p>
                    <h3>{currentEnergyCost.toFixed(2)} Kr/kWh</h3>
                </section>

            </section>

            <section className="data-cards">
                <section className="data-card">
                    <h2>Effektbehov över tid</h2>
                    <EffectLineChart data48h={companyData48h} data14d={companyData14d} currentTimeIndex={index} overview={true} />
                </section>
            </section>
            
            <section className="data-cards">
                 <section className="data-card">
                  <h2>Dagens total energiförbrukning</h2>
                  <p>Oförändrad efter optimering</p>
                  <h3>{Number(totalEnergyConsumption.toPrecision(4))} kWh</h3>
                </section>

                <section className="data-card">
                    <h2>Dagens CO₂e-utsläpp</h2>
                    <p>Beräknat med utsläppsfaktorn 0,059 kg CO₂e/kWh</p>
                    <h3>{totalCO_2.toFixed(2)} kg</h3>
                </section>
                <section className="data-card">
                    <h2>CO₂-jämförelse med dieselpersonbil</h2>
                    <p>Utsläppsfaktor för ny dieselpersonbil: 167,73 g CO₂/km </p>
                    <h3>{Number((totalCO_2/0.16773).toPrecision(4))} km</h3>
                </section>
                <section className="data-card">
                    <h2>Dagens besparing genom optimering</h2>
                    <p>Minskad elkostnad jämfört med utan optimering idag</p>
                    <h3>{totalSavings.toFixed(2)} Kr</h3>
                </section>

        </section>
       </div>
    );
}