
const { randomUUID } = require("crypto");

function workspaceMiddleware(req, res, next) {
    let workspaceId = req.cookies.careertrack_workspace;

    // Check whether the workspace ID is a valid UUID
    const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    // Create a workspace for a new visitor
    if (
        typeof workspaceId !== "string" ||
        !uuidPattern.test(workspaceId)
    ) {
        workspaceId = randomUUID();

        res.cookie("careertrack_workspace", workspaceId, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 365 * 24 * 60 * 60 * 1000,
            path: "/"
        });
    }

    // Make the workspace ID available to API routes
    req.workspaceId = workspaceId;

    next();
}

module.exports = workspaceMiddleware;
