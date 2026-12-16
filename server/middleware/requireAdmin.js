import { supabase } from "../utils/supabaseClient.js";

export async function requireAdmin(req, res, next) {

    // 1. Récupérer le token de connexion
    const header = req.get("Authorization") || "";
    const token = /^Bearer[ \t]+([^\s,]+)$/i.exec(header)?.[1];

    if (!token) {
        return res.status(401).json({
            error: "Connexion requise."
        });
    }

    try {

        // 2. Vérifier l'identité auprès de Supabase Auth
        const { data: auth, error: authError } =
            await supabase.auth.getUser(token);

        if (
            authError &&
            ![400, 401, 403].includes(authError.status)
        ) {
            return res.status(503).json({
                error: "Authentification indisponible."
            });
        }

        if (authError || !auth?.user?.id) {
            return res.status(401).json({
                error: "Session invalide ou expirée."
            });
        }

        // 3. Récupérer le rôle de l'utilisateur
        const { data: profile, error } = await supabase
            .from("profiles")
            .select("role")
            .eq("user_id", auth.user.id)
            .maybeSingle();

        if (error) {
            console.error(
                "Lecture du rôle impossible",
                error.code
            );

            return res.status(503).json({
                error: "Vérification des droits indisponible."
            });
        }

        // 4. Vérifier les droits administrateur
        if (profile?.role !== "admin") {
            return res.status(403).json({
                error: "Accès réservé aux administrateurs."
            });
        }

        // 5. Conserver l'identifiant de l'administrateur
        res.locals.adminUserId = auth.user.id;

    } catch {
        return res.status(503).json({
            error: "Vérification des droits indisponible."
        });
    }

    // 6. Autoriser la poursuite de la requête
    return next();
}