import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Takes</h1>
        <p className="text-sm text-muted-foreground">Higgsfield API + MCP test bench</p>
      </header>

      {/* Two columns on wide screens, stacked on phones. */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>New take</CardTitle>
            <CardDescription>Connects in step 4</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label>Model</Label>
              <Select disabled>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Choose a model" />
                </SelectTrigger>
              </Select>
            </div>
            <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
              The model&apos;s fields will show up here.
            </div>
            <Button disabled>Generate</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Takes <Badge variant="secondary">0</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="py-12 text-center text-sm text-muted-foreground">
              No takes yet. Your first video will show up here.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
