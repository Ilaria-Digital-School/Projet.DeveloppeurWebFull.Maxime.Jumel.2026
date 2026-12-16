import React from 'react'
import Link from 'next/link'
import Image, { StaticImageData } from 'next/image'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from '@/components/ui/button'

interface IsCardProps {
  name: string
  imageSrc: StaticImageData
  description: string
  href?: string
}

const IsCard = ({ name, imageSrc, description, href }: IsCardProps) => {
    return (
        <Card style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
            <CardHeader>
                <CardTitle className="text-lg font-semibold">{name}</CardTitle>
            </CardHeader>
            <CardContent>
                <Image src={imageSrc} alt={name} className="w-full rounded-lg" />
            </CardContent>
            <CardContent>
                <CardDescription>{description ? description : "Aucune description disponible."}</CardDescription>
            </CardContent>
            <div className="flex justify-start px-4 gap-4 p-1">
                <Link href={href || '#'}>
                    <Button className="mt-4 w-full" variant="outline" size="sm">
                        Voir le projet
                    </Button>
                </Link>
                <Link href={href || '#'}>
                    <Button className="mt-4 w-full" variant="destructive" size="sm">
                        X
                    </Button>
                </Link>
            </div>
            
        </Card>
    )
}

export default IsCard
