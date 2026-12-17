"use client"; 

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";


export default function Sidebar(){
    const pathname = usePathname();
    const routeCompanyID = pathname.split("/")[2];
    const [companyID, setCompanyID] = useState(
        routeCompanyID?.startsWith("foretag") ? routeCompanyID : ""
    );

    useEffect(() => {
        if (routeCompanyID?.startsWith("foretag")) {
            sessionStorage.setItem("selectedCompanyID", routeCompanyID);
            setCompanyID(routeCompanyID);
            return;
        }

        setCompanyID(sessionStorage.getItem("selectedCompanyID") || "");
    }, [pathname]);

    let overviewClassName = "sidebar-link"
    let companyClassName = "sidebar-link"

    switch(pathname.split("/")[3]){
        case("overview"):
            overviewClassName = "sidebar-active";
            break;

        case("company"):
            companyClassName = "sidebar-active"
            break;
    } 

    return(
        <nav className="sidebar">
            <h1 className="sidebar-heading"> 
                Vårgårda Industriområde
            </h1>
            <div>
                
                {companyID && (
                    <Link
                        className={pathname === `/dashboard/${companyID}` ? "sidebar-active" : "sidebar-link"}
                        href={`/dashboard/${companyID}`}
                    >
                        <img src="/information.svg" alt="" width={18} height={18} />
                        Informationssida
                    </Link>
                )}

                <Link className={overviewClassName} href={companyID ? `/dashboard/${companyID}/overview` : "/login"} >
                    <img src="/factory.svg" alt="" />

                    Översikt
                </Link>

                <Link className={companyClassName} href={companyID ? `/dashboard/${companyID}/company` : "/login"}>
                    <img src="/house.svg" alt="" />

                    Mitt företag
                </Link>

                <Link className="sidebar-link" href="/login">
              
                    Tillbaka till väljar sidan
                </Link>

            </div>
        </nav>
    )
}