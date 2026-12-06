import swaggerJsdoc, { type Options } from "swagger-jsdoc";

const swaggerOptions: Options = {
    definition: {
        openapi: "3.1.0",
        info: {
            title: "Treina MAIS",
            version: "0.1.0",
            description: "Documentação da API do Treina MAIS",
        },
        servers: [
            {
                url: "http://localhost:3000",
                description: "Servidor Local",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                },
            },
        },
    },
    apis: [
        "./src/auth/*.ts",
        "./src/users/*.ts",
        "./src/treinos/*.ts",
        "./src/suplementos/*.ts",
        "./src/avaliacoes/*.ts",
    ],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);