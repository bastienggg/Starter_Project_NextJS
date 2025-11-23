import { requireAuth } from "@/lib/auth-helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth";

export default async function DashboardPage() {
  const user = await requireAuth();

  return (
    <div className="container mx-auto p-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <Button variant="outline" type="submit">
              Déconnexion
            </Button>
          </form>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bienvenue, {user.name || "Utilisateur"} !</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <span className="font-medium">Email:</span> {user.email}
            </div>
            <div>
              <span className="font-medium">Rôle:</span>{" "}
              <span
                className={
                  user.role === "ADMIN"
                    ? "text-orange-600 font-semibold"
                    : "text-blue-600"
                }
              >
                {user.role}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Protection des routes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Cette page est protégée par authentification. Seuls les
              utilisateurs connectés peuvent y accéder.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
