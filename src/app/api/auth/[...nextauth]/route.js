import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    providers.push(
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        })
    );
}

if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    providers.push(
        GitHubProvider({
            clientId: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
        })
    );
}

providers.push(
    CredentialsProvider({
        name: "Credentials",
        credentials: {
            email: { label: "Email", type: "email" },
            password: { label: "Password", type: "password" },
        },
        async authorize(credentials) {
            if (!credentials?.email || !credentials?.password) {
                return null;
            }

            await connectDB();
            const user = await User.findOne({ email: credentials.email.toLowerCase() });

            if (!user) {
                return null;
            }

            if (!user.password) {
                return null;
            }

            if (user.isBlocked) {
                throw new Error("blocked");
            }

            if (user.isVerified === false) {
                throw new Error("unverified");
            }

            const valid = await user.comparePassword(credentials.password);
            if (!valid) {
                const updated = await User.findOneAndUpdate(
                    { email: credentials.email.toLowerCase() },
                    { $inc: { loginAttempts: 1 } },
                    { new: true, upsert: false }
                );

                const attemptsUsed = updated.loginAttempts || 0;
                const isNowBlocked = attemptsUsed >= 5;

                if (isNowBlocked) {
                    await User.updateOne({ _id: updated._id }, { $set: { isBlocked: true } });
                    throw new Error("blocked");
                }
                return null;
            }

            if (user.loginAttempts > 0) {
                await User.findOneAndUpdate(
                    { email: credentials.email.toLowerCase() },
                    { $set: { loginAttempts: 0 } }
                );
            }

            const adminEmail = (process.env.ADMIN_EMAIL || "docschedule.noreply@gmail.com").toLowerCase();
            let userRole = (user.role || "patient").toLowerCase();
            if (user.email.toLowerCase() === adminEmail) {
                userRole = "admin";
            }

            return {
                id: user._id.toString(),
                name: user.fullName,
                email: user.email,
                role: userRole,
                image: user.image,
                phone: user.phone,
            };
        },
    })
);

export const authOptions = {
    providers,

    callbacks: {
        async signIn({ user, account }) {
            if (account.provider === "google" || account.provider === "github") {
                try {
                    await connectDB();

                    const existing = await User.findOne({ email: user.email });
                    const adminEmail = (process.env.ADMIN_EMAIL || "docschedule.noreply@gmail.com").toLowerCase();
                    const assignedRole = user.email.toLowerCase() === adminEmail ? "admin" : "patient";

                    if (!existing) {
                        await User.create({
                            fullName: user.name || "Unknown",
                            email: user.email,
                            image: user.image || "",
                            provider: account.provider,
                            role: assignedRole,
                            isVerified: true,
                        });
                    } else {
                        let needsUpdate = false;

                        if (!existing.isVerified) {
                            existing.isVerified = true;
                            needsUpdate = true;
                        }

                        if (existing.role !== assignedRole && existing.email === adminEmail) {
                            existing.role = "admin";
                            needsUpdate = true;
                        }

                        if (needsUpdate) {
                            await existing.save();
                        }
                    }
                } catch (err) {
                    console.error("Error saving/linking OAuth user:", err);
                    return false;
                }
            }
            return true;
        },

        async jwt({ token, user, account, trigger, session }) {
            if (user && account) {
                token.id = user.id;
                token.role = (user.role || "patient").toLowerCase();
                token.phone = user.phone;
                token.provider = account.provider;
                token.email = user.email;
            }

            if (token.provider && token.provider !== "credentials" && !token.dbCheck) {
                try {
                    await connectDB();
                    const dbUser = await User.findOne({ email: token.email });
                    if (dbUser) {
                        token.id = dbUser._id.toString();
                        token.role = (dbUser.role || "patient").toLowerCase();
                        token.phone = dbUser.phone;
                        token.dbCheck = true;
                    }
                } catch (err) {
                    console.error("JWT Callback DB Check Error:", err);
                }
            }

            if (trigger === "update" && session) {
                if (session.user) {
                    token.name = session.user.name || token.name;
                    token.email = session.user.email || token.email;
                    token.picture = session.user.image || token.picture;
                    token.phone = session.user.phone || token.phone;
                    token.role = session.user.role || token.role;
                }
            }
            return token;
        },

        async session({ session, token }) {
            if (token) {
                session.user.id = token.id;
                session.user.role = token.role;
                session.user.phone = token.phone;
                session.user.provider = token.provider;
            }
            return session;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: {
        strategy: "jwt",
    },

    secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
