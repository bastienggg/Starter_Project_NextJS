import prisma from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { User } from "@/types/user.types";

export default async function UsersPage() {
  // Requête Prisma directement dans le Server Component
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Users List</h1>

      {users.length === 0 ? (
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">
              No users found. Start by creating some users in your database.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {users.map((user: User) => (
            <Card key={user.id}>
              <CardHeader>
                <CardTitle>{user.name || "Anonymous"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm">
                  <p className="text-muted-foreground">
                    <span className="font-medium">Email:</span> {user.email}
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium">Role:</span> {user.role}
                  </p>
                  <p className="text-muted-foreground">
                    <span className="font-medium">Joined:</span>{" "}
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
