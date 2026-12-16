"use client"

import Image from "next/image"
import faxeImg from "@/app/images/img-random/faxe.webp"
import apiRestAiImg from "@/app/images/portfolio/api_rest_ai.webp"
import { AppSidebar } from "@/components/app-sidebar"
import { AuthGuard, useUser } from "@/components/auth-guard"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import IsCard from "../Composent/IsCard"


function Stats() {
  const user = useUser()
  const stats = [
    { label: "Solde", value: `${user.solde.toFixed(2)} €` },
    { label: "Crédits", value: user.credits },
    { label: "Projets", value: user.prj },
    { label: "Commandes", value: user.cmd },
    { label: "Tickets", value: user.ticket },
  ]

  const mainDash = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "start",
    height: "100%",
    width: "100%",
  }

  const styles = `
    @keyframes fadeInUp {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .stat-card {
      animation: fadeInUp 0.5s ease-out forwards;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .stat-card:hover {
      transform: translateY(-6px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
    }

    .stat-card:nth-child(1) { animation-delay: 0.05s; }
    .stat-card:nth-child(2) { animation-delay: 0.15s; }
    .stat-card:nth-child(3) { animation-delay: 0.25s; }
    .stat-card:nth-child(4) { animation-delay: 0.35s; }
    .stat-card:nth-child(5) { animation-delay: 0.45s; }

    .activity-card {
      animation: fadeInUp 0.6s ease-out 0.5s forwards;
      opacity: 0;
      transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .activity-card:hover {
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12);
    }

    .header-title {
      animation: fadeInUp 0.5s ease-out forwards;
    }
    .none-list {
      list-style: none;
    }

  `

  return (
    <>
      <style>{styles}</style>
      <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
        <div className="header-title">
          <h1 className="text-2xl font-bold">Bonjour, {user.pseudo}</h1>
          <p className="text-sm text-muted-foreground">
            Voici un aperçu de votre compte.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => (
            <Card key={stat.label} className="stat-card">
              <CardHeader>
                <CardDescription>{stat.label}</CardDescription>
                <CardTitle className="text-2xl tabular-nums">{stat.value}</CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
        <Separator className="my-4" />
        <div className="flex p-4 gap-4">
          <h2 className="text-lg font-semibold">Projet Active</h2>
        </div>
        <div className="flex flex-col gap-4 p-4">
          <ul className="none-list flex flex-wrap items-center gap-4">
            <li>
              <IsCard name="Projet 1" imageSrc={apiRestAiImg} description="Description du projet 1" />
            </li>
            <li>
              <IsCard name="Projet 2" imageSrc={apiRestAiImg} description="Description du projet 2" />
            </li>
          </ul>
        </div>
      </div>
    </>
  )
}

export default function Page() {
  return (
    <AuthGuard>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset>
          <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-vertical:h-4 data-vertical:self-auto"
            />
            <span className="font-medium">Dashboard</span>
          </header>
          <Stats />
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  )
}
