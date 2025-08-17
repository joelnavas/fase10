import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-10rem)] gap-8">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-4xl font-bold font-headline">Welcome to Firebase Studio</CardTitle>
          <CardDescription className="text-lg pt-2">
            This is your Next.js application.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 p-6">
          <p className="text-center text-muted-foreground">
            You can start by editing this file in <code>src/app/page.tsx</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
