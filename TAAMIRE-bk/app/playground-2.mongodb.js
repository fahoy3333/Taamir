/* global use, db */
// MongoDB Playground
// To disable this template go to Settings | MongoDB | Use Default Template For Playground.
// Make sure you are connected to enable completions and to be able to run a playground.
// Use Ctrl+Space inside a snippet or a string literal to trigger completions.
// The result of the last command run in a playground is shown on the results panel.
// By default the first 20 documents will be returned with a cursor.
// Use 'console.log()' to print to the debug output.
// For more documentation on playgrounds please refer to
// https://www.mongodb.com/docs/mongodb-vscode/playgrounds/
use("Taamire-db");

db.users.updateOne(
  { phone_number: "9999" }, // Filtre pour trouver l'utilisateur
  {
    $set: {
      password: "$2b$10$CwTycUXWue0Thq9StjUM0uJ8bWjQpQh8/9r8K6t5s8K9q9p9q9p9q", // bcrypt hash de 'admin123'
      role: "admin",
      status: "active",
      created_at: new Date(), // Met à jour la date de création si nécessaire
    },
  },
  { upsert: true } // Crée l'utilisateur s'il n'existe pas
);

const user = await db.collection("users").findOne({ role: "admin" });
if (user) {
  const transformedUser = {
    id: user._id.toString(),
    full_name: user.full_name || "Admin",
    phone_number: user.phone_number,
    password: user.password,
    role: user.role,
    status: user.status,
    created_at: user.created_at.toISOString(),
  };
  console.log("Admin user:", transformedUser);
} else {
  console.error("Aucun utilisateur admin trouvé.");
}
