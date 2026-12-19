DO $$
DECLARE
    v_role_personal_id INT;
    v_role_global_id INT;
    v_personal_user_id INT;
    v_personal_id INT;
    v_global_user_id INT;
    v_global_id INT;
    v_workout_id INT;
    v_exercise_id INT;
    -- Senha padrão: 12345678 (formato salt:scrypt_hash)
    v_default_password TEXT := '00000000000000000000000000000000:8501766114bd37548a7dd704a66cc4884704bcfcc0db327da27ca7e3f08f323228a9b6caf9d5c571f8448515ec428713956fe2b7c1adc31965416fe42e7ea24c';
BEGIN
    -- 0. Insert Roles ("personal" | "global")
    SELECT id INTO v_role_personal_id FROM "Role" WHERE "name" = 'personal';
    IF NOT FOUND THEN
        INSERT INTO "Role" ("name") VALUES ('personal') RETURNING id INTO v_role_personal_id;
    END IF;

    SELECT id INTO v_role_global_id FROM "Role" WHERE "name" = 'global';
    IF NOT FOUND THEN
        INSERT INTO "Role" ("name") VALUES ('global') RETURNING id INTO v_role_global_id;
    END IF;

    -- 1. Get or Create Personal User & Profile
    SELECT id INTO v_personal_user_id FROM "User" WHERE "user_name" = 'thyago.garcia';
    IF NOT FOUND THEN
        INSERT INTO "User" ("user_name", "email", "password", "role_id", "created_at", "updated_at")
        VALUES ('thyago.garcia', 'thyago.garcia@gym.com', v_default_password, v_role_personal_id, NOW(), NOW())
        RETURNING id INTO v_personal_user_id;
    ELSE
        UPDATE "User" SET "password" = v_default_password, "role_id" = v_role_personal_id, "updated_at" = NOW()
        WHERE id = v_personal_user_id;
    END IF;

    SELECT id INTO v_personal_id FROM "Personal" WHERE "user_id" = v_personal_user_id;
    IF NOT FOUND THEN
        INSERT INTO "Personal" ("name", "user_id")
        VALUES ('Thyago Garcia', v_personal_user_id)
        RETURNING id INTO v_personal_id;
    END IF;

    -- 2. Get or Create Global User (togarci) & Profile
    SELECT id INTO v_global_user_id FROM "User" WHERE "user_name" = 'togarci';
    IF NOT FOUND THEN
        INSERT INTO "User" ("user_name", "email", "password", "role_id", "created_at", "updated_at")
        VALUES ('togarci', 'togarci@gym.com', v_default_password, v_role_global_id, NOW(), NOW())
        RETURNING id INTO v_global_user_id;
    ELSE
        UPDATE "User" SET "password" = v_default_password, "role_id" = v_role_global_id, "updated_at" = NOW()
        WHERE id = v_global_user_id;
    END IF;

    SELECT id INTO v_global_id FROM "Global" WHERE "user_id" = v_global_user_id;
    IF NOT FOUND THEN
        INSERT INTO "Global" ("name", "user_id", "personal_id")
        VALUES ('togarci', v_global_user_id, v_personal_id)
        RETURNING id INTO v_global_id;
    ELSE
        UPDATE "Global" SET "personal_id" = v_personal_id
        WHERE id = v_global_id;
    END IF;

    -- =========================================================================
    -- 3. Catálogo Completo de Exercícios (idempotente via ON CONFLICT)
    -- =========================================================================

    -- Peito
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Supino Vertical', 'Peito', NOW()),
        ('Supino Vertical Articulado', 'Peito', NOW()),
        ('Supino Vertical Pegada Neutra', 'Peito', NOW()),
        ('Supino Vertical Unilateral na Máquina', 'Peito', NOW()),
        ('Supino Reto com Barra', 'Peito', NOW()),
        ('Supino Reto com Halteres', 'Peito', NOW()),
        ('Supino Reto no Smith', 'Peito', NOW()),
        ('Supino Reto na Máquina', 'Peito', NOW()),
        ('Supino Reto Articulado', 'Peito', NOW()),
        ('Supino Reto Convergente', 'Peito', NOW()),
        ('Supino Reto na Polia', 'Peito', NOW()),
        ('Supino Reto Pegada Neutra com Halteres', 'Peito', NOW()),
        ('Supino Reto Pegada Supinada (Invertida)', 'Peito', NOW()),
        ('Supino Reto Pegada Aberta com Barra', 'Peito', NOW()),
        ('Supino Reto Unilateral com Halter', 'Peito', NOW()),
        ('Supino Reto Alternado com Halteres', 'Peito', NOW()),
        ('Supino Reto com Pausa', 'Peito', NOW()),
        ('Supino Reto com Correntes / Elástico', 'Peito', NOW()),
        ('Supino Spoto', 'Peito', NOW()),
        ('Supino Larsen', 'Peito', NOW()),
        ('Supino Guilhotina com Barra', 'Peito', NOW()),
        ('Supino no Chão com Barra (Floor Press)', 'Peito', NOW()),
        ('Supino no Chão com Halteres (Floor Press)', 'Peito', NOW()),
        ('Supino Inclinado com Barra', 'Peito', NOW()),
        ('Supino Inclinado com Halteres', 'Peito', NOW()),
        ('Supino Inclinado no Smith', 'Peito', NOW()),
        ('Supino Inclinado na Máquina', 'Peito', NOW()),
        ('Supino Inclinado Articulado', 'Peito', NOW()),
        ('Supino Inclinado Convergente', 'Peito', NOW()),
        ('Supino Inclinado na Polia', 'Peito', NOW()),
        ('Supino Inclinado Pegada Neutra com Halteres', 'Peito', NOW()),
        ('Supino Inclinado Unilateral com Halter', 'Peito', NOW()),
        ('Supino Inclinado Alternado com Halteres', 'Peito', NOW()),
        ('Supino Declinado com Barra', 'Peito', NOW()),
        ('Supino Declinado com Halteres', 'Peito', NOW()),
        ('Supino Declinado no Smith', 'Peito', NOW()),
        ('Supino Declinado na Máquina', 'Peito', NOW()),
        ('Supino Declinado Articulado', 'Peito', NOW()),
        ('Supino em Pé na Polia', 'Peito', NOW()),
        ('Supino Unilateral em Pé na Polia', 'Peito', NOW()),
        ('Supino Svend (Press com Anilha)', 'Peito', NOW()),
        ('Supino Hex Press com Halteres (Crush Press)', 'Peito', NOW()),
        ('Supino Landmine em Pé', 'Peito', NOW()),
        ('Supino Landmine Ajoelhado', 'Peito', NOW()),
        ('Fly', 'Peito', NOW()),
        ('Peck Deck (Voador)', 'Peito', NOW()),
        ('Peck Deck Unilateral', 'Peito', NOW()),
        ('Crucifixo Reto com Halteres', 'Peito', NOW()),
        ('Crucifixo Inclinado com Halteres', 'Peito', NOW()),
        ('Crucifixo Declinado com Halteres', 'Peito', NOW()),
        ('Crucifixo Reto na Polia', 'Peito', NOW()),
        ('Crucifixo Inclinado na Polia', 'Peito', NOW()),
        ('Crucifixo Declinado na Polia', 'Peito', NOW()),
        ('Crucifixo Unilateral na Polia', 'Peito', NOW()),
        ('Crucifixo na Máquina', 'Peito', NOW()),
        ('Crucifixo nas Argolas', 'Peito', NOW()),
        ('Crucifixo no TRX', 'Peito', NOW()),
        ('Crucifixo no Chão com Halteres', 'Peito', NOW()),
        ('Crossover Polia Alta', 'Peito', NOW()),
        ('Crossover Polia Média', 'Peito', NOW()),
        ('Crossover Polia Baixa', 'Peito', NOW()),
        ('Crossover Polia Alta Unilateral', 'Peito', NOW()),
        ('Crossover Polia Média Unilateral', 'Peito', NOW()),
        ('Crossover Polia Baixa Unilateral', 'Peito', NOW()),
        ('Crossover Sentado no Banco', 'Peito', NOW()),
        ('Flexão de Braço Tradicional', 'Peito', NOW()),
        ('Flexão de Braço com Joelhos Apoiados', 'Peito', NOW()),
        ('Flexão de Braço Inclinada', 'Peito', NOW()),
        ('Flexão de Braço Declinada', 'Peito', NOW()),
        ('Flexão de Braço Aberta', 'Peito', NOW()),
        ('Flexão de Braço Arqueiro', 'Peito', NOW()),
        ('Flexão de Braço Pliométrica (com Palma)', 'Peito', NOW()),
        ('Flexão de Braço com Déficit (nos Halteres)', 'Peito', NOW()),
        ('Flexão de Braço com Sobrecarga', 'Peito', NOW()),
        ('Flexão de Braço com Elástico', 'Peito', NOW()),
        ('Flexão de Braço no TRX', 'Peito', NOW()),
        ('Flexão de Braço nas Argolas', 'Peito', NOW()),
        ('Flexão de Braço Hindu', 'Peito', NOW()),
        ('Flexão de Braço Spiderman', 'Peito', NOW()),
        ('Flexão de Braço Unilateral', 'Peito', NOW()),
        ('Mergulho nas Paralelas (Foco Peito)', 'Peito', NOW()),
        ('Mergulho no Graviton (Foco Peito)', 'Peito', NOW()),
        ('Mergulho nas Argolas (Ring Dip)', 'Peito', NOW()),
        ('Pullover com Halter', 'Peito', NOW()),
        ('Pullover com Barra', 'Peito', NOW()),
        ('Pullover na Máquina', 'Peito', NOW()),
        ('Pullover com Anilha', 'Peito', NOW()),
        ('Adução Horizontal na Polia (Around the World)', 'Peito', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Costas
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Trapezio', 'Costas', NOW()),
        ('Puxada Frontal Neutra', 'Costas', NOW()),
        ('Puxada Triângulo', 'Costas', NOW()),
        ('Remada Aberta', 'Costas', NOW()),
        ('Serrote Unilateral', 'Costas', NOW()),
        ('Barra Fixa Pronada Aberta', 'Costas', NOW()),
        ('Barra Fixa Pronada Média', 'Costas', NOW()),
        ('Barra Fixa Pronada Fechada', 'Costas', NOW()),
        ('Barra Fixa Supinada (Chin-up)', 'Costas', NOW()),
        ('Barra Fixa Neutra', 'Costas', NOW()),
        ('Barra Fixa no Graviton (Assistida)', 'Costas', NOW()),
        ('Barra Fixa com Elástico', 'Costas', NOW()),
        ('Barra Fixa com Sobrecarga', 'Costas', NOW()),
        ('Barra Fixa Comando', 'Costas', NOW()),
        ('Barra Fixa Arqueiro', 'Costas', NOW()),
        ('Barra Fixa L-Sit', 'Costas', NOW()),
        ('Barra Fixa Atrás da Nuca', 'Costas', NOW()),
        ('Barra Fixa Excêntrica (Negativa)', 'Costas', NOW()),
        ('Barra Australiana (Remada Invertida)', 'Costas', NOW()),
        ('Barra Australiana Supinada', 'Costas', NOW()),
        ('Barra Australiana no TRX', 'Costas', NOW()),
        ('Barra Australiana nas Argolas', 'Costas', NOW()),
        ('Retração Escapular na Barra Fixa (Scapular Pull-up)', 'Costas', NOW()),
        ('Puxada Alta Pronada Aberta', 'Costas', NOW()),
        ('Puxada Alta Pronada Média', 'Costas', NOW()),
        ('Puxada Alta Pronada Fechada', 'Costas', NOW()),
        ('Puxada Alta Supinada', 'Costas', NOW()),
        ('Puxada Alta Neutra Aberta (Barra Romana)', 'Costas', NOW()),
        ('Puxada Alta Atrás da Nuca', 'Costas', NOW()),
        ('Puxada Alta Unilateral na Polia', 'Costas', NOW()),
        ('Puxada Alta Ajoelhada na Polia', 'Costas', NOW()),
        ('Puxada Alta Ajoelhada Unilateral (Iliac Pulldown)', 'Costas', NOW()),
        ('Puxada Alta Cruzada na Polia (Cross Lat Pulldown)', 'Costas', NOW()),
        ('Puxada Alta com Corda', 'Costas', NOW()),
        ('Puxada Alta Articulada', 'Costas', NOW()),
        ('Puxada Alta Articulada Unilateral', 'Costas', NOW()),
        ('Puxada Alta na Máquina', 'Costas', NOW()),
        ('Puxada Frente', 'Costas', NOW()),
        ('Puxada Neutra', 'Costas', NOW()),
        ('Pulldown com Barra Reta', 'Costas', NOW()),
        ('Pulldown com Corda', 'Costas', NOW()),
        ('Pulldown com Triângulo', 'Costas', NOW()),
        ('Pulldown Pegada Neutra', 'Costas', NOW()),
        ('Pulldown Unilateral na Polia', 'Costas', NOW()),
        ('Pulldown Ajoelhado na Polia', 'Costas', NOW()),
        ('Pulldown no Banco Inclinado na Polia', 'Costas', NOW()),
        ('Pullover na Polia Alta', 'Costas', NOW()),
        ('Remada Curvada com Barra Pronada', 'Costas', NOW()),
        ('Remada Curvada com Barra Supinada (Yates Row)', 'Costas', NOW()),
        ('Remada Pendlay', 'Costas', NOW()),
        ('Remada Curvada com Halteres', 'Costas', NOW()),
        ('Remada Curvada com Halteres Pegada Supinada', 'Costas', NOW()),
        ('Remada Curvada no Smith', 'Costas', NOW()),
        ('Remada Curvada na Polia Baixa', 'Costas', NOW()),
        ('Remada Unilateral com Halter em Pé (Apoiado)', 'Costas', NOW()),
        ('Remada Kroc (Kroc Row)', 'Costas', NOW()),
        ('Remada Cavalinho (Barra T)', 'Costas', NOW()),
        ('Remada Cavalinho na Máquina (Peito Apoiado)', 'Costas', NOW()),
        ('Remada Cavalinho Unilateral (Meadows Row)', 'Costas', NOW()),
        ('Remada Landmine Bilateral', 'Costas', NOW()),
        ('Remada Seal Row com Barra', 'Costas', NOW()),
        ('Remada Seal Row com Halteres', 'Costas', NOW()),
        ('Remada no Banco Inclinado com Halteres (Peito Apoiado)', 'Costas', NOW()),
        ('Remada no Banco Inclinado com Barra (Peito Apoiado)', 'Costas', NOW()),
        ('Remada Gorila com Kettlebells', 'Costas', NOW()),
        ('Remada Renegade (Renegade Row)', 'Costas', NOW()),
        ('Remada Baixa com Triângulo', 'Costas', NOW()),
        ('Remada Baixa Pronada Aberta', 'Costas', NOW()),
        ('Remada Baixa Supinada', 'Costas', NOW()),
        ('Remada Baixa Neutra Aberta (Barra Romana)', 'Costas', NOW()),
        ('Remada Baixa com Corda', 'Costas', NOW()),
        ('Remada Baixa Unilateral na Polia', 'Costas', NOW()),
        ('Remada Unilateral Ajoelhada na Polia', 'Costas', NOW()),
        ('Remada Unilateral na Polia Média', 'Costas', NOW()),
        ('Remada Alta na Polia para Costas (High Row)', 'Costas', NOW()),
        ('Remada Sentada no Cabo com Peito Apoiado', 'Costas', NOW()),
        ('Remada na Máquina Pegada Neutra', 'Costas', NOW()),
        ('Remada na Máquina Pegada Pronada', 'Costas', NOW()),
        ('Remada na Máquina Pegada Supinada', 'Costas', NOW()),
        ('Remada na Máquina Unilateral', 'Costas', NOW()),
        ('Remada Articulada (Hammer)', 'Costas', NOW()),
        ('Remada Articulada Unilateral', 'Costas', NOW()),
        ('Remada Articulada Alta (High Row)', 'Costas', NOW()),
        ('Remada Articulada Baixa (Low Row)', 'Costas', NOW()),
        ('Remada com Elástico', 'Costas', NOW()),
        ('Retração Escapular na Polia Baixa', 'Costas', NOW()),
        ('Remada Front Lever (Tuck)', 'Costas', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Trapézio
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Encolhimento com Barra pela Frente', 'Trapézio', NOW()),
        ('Encolhimento com Barra por Trás (Haney Shrug)', 'Trapézio', NOW()),
        ('Encolhimento com Halteres em Pé', 'Trapézio', NOW()),
        ('Encolhimento com Halteres Sentado', 'Trapézio', NOW()),
        ('Encolhimento com Halteres no Banco Inclinado', 'Trapézio', NOW()),
        ('Encolhimento Unilateral com Halter', 'Trapézio', NOW()),
        ('Encolhimento no Smith', 'Trapézio', NOW()),
        ('Encolhimento na Máquina', 'Trapézio', NOW()),
        ('Encolhimento na Polia Baixa', 'Trapézio', NOW()),
        ('Encolhimento na Polia Unilateral', 'Trapézio', NOW()),
        ('Encolhimento com Barra Hexagonal (Trap Bar)', 'Trapézio', NOW()),
        ('Encolhimento com Anilhas', 'Trapézio', NOW()),
        ('Encolhimento Kelso no Banco Inclinado', 'Trapézio', NOW()),
        ('Encolhimento Acima da Cabeça com Barra (Overhead Shrug)', 'Trapézio', NOW()),
        ('Encolhimento no Aparelho de Panturrilha em Pé', 'Trapézio', NOW()),
        ('Remada Alta com Barra', 'Trapézio', NOW()),
        ('Remada Alta com Barra W', 'Trapézio', NOW()),
        ('Remada Alta com Halteres', 'Trapézio', NOW()),
        ('Remada Alta na Polia', 'Trapézio', NOW()),
        ('Remada Alta na Polia com Corda', 'Trapézio', NOW()),
        ('Remada Alta no Smith', 'Trapézio', NOW()),
        ('Remada Alta com Kettlebell', 'Trapézio', NOW()),
        ('Elevação Y no Banco Inclinado (Trapézio Inferior)', 'Trapézio', NOW()),
        ('Elevação Y na Polia (Trapézio Inferior)', 'Trapézio', NOW()),
        ('Elevação Y no TRX (Trapézio Inferior)', 'Trapézio', NOW()),
        ('Elevação T no Banco Inclinado (Trapézio Médio)', 'Trapézio', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Lombar
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Hiperextensão Lombar no Banco Romano (45°)', 'Lombar', NOW()),
        ('Hiperextensão Lombar no Banco Horizontal', 'Lombar', NOW()),
        ('Hiperextensão Lombar com Sobrecarga', 'Lombar', NOW()),
        ('Hiperextensão Lombar Unilateral', 'Lombar', NOW()),
        ('Hiperextensão Lombar Isométrica', 'Lombar', NOW()),
        ('Extensão Lombar na Máquina', 'Lombar', NOW()),
        ('Extensão Lombar na Bola Suíça', 'Lombar', NOW()),
        ('Extensão Lombar no Solo (Superman)', 'Lombar', NOW()),
        ('Superman Alternado', 'Lombar', NOW()),
        ('Superman Isométrico', 'Lombar', NOW()),
        ('Hiperextensão Reversa (Reverse Hyper)', 'Lombar', NOW()),
        ('Bom Dia com Barra (Good Morning)', 'Lombar', NOW()),
        ('Bom Dia Sentado com Barra', 'Lombar', NOW()),
        ('Bom Dia no Smith', 'Lombar', NOW()),
        ('Bom Dia com Elástico', 'Lombar', NOW()),
        ('Bom Dia no Hack Invertido', 'Lombar', NOW()),
        ('Perdigueiro (Bird-Dog)', 'Lombar', NOW()),
        ('Levantamento Terra Parcial no Rack (Rack Pull)', 'Lombar', NOW()),
        ('Jefferson Curl', 'Lombar', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Ombros
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Desenvolvimento', 'Ombros', NOW()),
        ('Elevação Lateral', 'Ombros', NOW()),
        ('Desenvolvimento Militar com Barra em Pé', 'Ombros', NOW()),
        ('Desenvolvimento com Barra Sentado', 'Ombros', NOW()),
        ('Desenvolvimento Atrás da Nuca com Barra', 'Ombros', NOW()),
        ('Desenvolvimento com Halteres Sentado', 'Ombros', NOW()),
        ('Desenvolvimento com Halteres em Pé', 'Ombros', NOW()),
        ('Desenvolvimento com Halteres Pegada Neutra', 'Ombros', NOW()),
        ('Desenvolvimento Unilateral com Halter Sentado', 'Ombros', NOW()),
        ('Desenvolvimento Unilateral com Halter em Pé', 'Ombros', NOW()),
        ('Desenvolvimento Alternado com Halteres', 'Ombros', NOW()),
        ('Desenvolvimento Arnold', 'Ombros', NOW()),
        ('Desenvolvimento Arnold Unilateral', 'Ombros', NOW()),
        ('Desenvolvimento no Smith', 'Ombros', NOW()),
        ('Desenvolvimento no Smith Atrás da Nuca', 'Ombros', NOW()),
        ('Desenvolvimento na Máquina', 'Ombros', NOW()),
        ('Desenvolvimento Articulado', 'Ombros', NOW()),
        ('Desenvolvimento Articulado Unilateral', 'Ombros', NOW()),
        ('Desenvolvimento na Polia', 'Ombros', NOW()),
        ('Desenvolvimento Landmine Unilateral', 'Ombros', NOW()),
        ('Desenvolvimento Landmine Bilateral', 'Ombros', NOW()),
        ('Desenvolvimento com Kettlebell (Unilateral)', 'Ombros', NOW()),
        ('Desenvolvimento com Dois Kettlebells', 'Ombros', NOW()),
        ('Desenvolvimento Z Press', 'Ombros', NOW()),
        ('Desenvolvimento Bradford (Bradford Press)', 'Ombros', NOW()),
        ('Viking Press', 'Ombros', NOW()),
        ('Push Press com Barra', 'Ombros', NOW()),
        ('Push Press com Halteres', 'Ombros', NOW()),
        ('Flexão Pike (Pike Push-up)', 'Ombros', NOW()),
        ('Flexão na Parada de Mão (Handstand Push-up)', 'Ombros', NOW()),
        ('Elevação Lateral com Halteres em Pé', 'Ombros', NOW()),
        ('Elevação Lateral com Halteres Sentado', 'Ombros', NOW()),
        ('Elevação Lateral Unilateral com Halter', 'Ombros', NOW()),
        ('Elevação Lateral Inclinada Unilateral (no Pilar)', 'Ombros', NOW()),
        ('Elevação Lateral Deitado de Lado no Banco Inclinado', 'Ombros', NOW()),
        ('Elevação Lateral na Polia Baixa Unilateral', 'Ombros', NOW()),
        ('Elevação Lateral na Polia (Cruzada / Bilateral)', 'Ombros', NOW()),
        ('Elevação Lateral na Polia por Trás do Corpo', 'Ombros', NOW()),
        ('Elevação Lateral na Polia na Altura da Coxa', 'Ombros', NOW()),
        ('Elevação Lateral na Máquina', 'Ombros', NOW()),
        ('Elevação Lateral com Elástico', 'Ombros', NOW()),
        ('Elevação Lateral Parcial Pesada', 'Ombros', NOW()),
        ('Elevação Lateral Completa (Lu Raises)', 'Ombros', NOW()),
        ('Elevação no Plano Escapular (Scaption)', 'Ombros', NOW()),
        ('Elevação Frontal com Halteres', 'Ombros', NOW()),
        ('Elevação Frontal Alternada com Halteres', 'Ombros', NOW()),
        ('Elevação Frontal Pegada Neutra (Martelo)', 'Ombros', NOW()),
        ('Elevação Frontal com Barra Reta', 'Ombros', NOW()),
        ('Elevação Frontal com Barra W', 'Ombros', NOW()),
        ('Elevação Frontal com Anilha', 'Ombros', NOW()),
        ('Elevação Frontal com Kettlebell', 'Ombros', NOW()),
        ('Elevação Frontal na Polia Baixa com Barra', 'Ombros', NOW()),
        ('Elevação Frontal na Polia Baixa com Corda', 'Ombros', NOW()),
        ('Elevação Frontal na Polia Unilateral', 'Ombros', NOW()),
        ('Elevação Frontal no Banco Inclinado', 'Ombros', NOW()),
        ('Volante com Anilha (Steering Wheel)', 'Ombros', NOW()),
        ('Crucifixo Invertido no Peck Deck', 'Ombros', NOW()),
        ('Crucifixo Invertido Unilateral no Peck Deck', 'Ombros', NOW()),
        ('Crucifixo Invertido na Máquina', 'Ombros', NOW()),
        ('Crucifixo Invertido com Halteres Curvado', 'Ombros', NOW()),
        ('Crucifixo Invertido com Halteres Sentado', 'Ombros', NOW()),
        ('Crucifixo Invertido no Banco Inclinado com Halteres', 'Ombros', NOW()),
        ('Crucifixo Invertido na Polia Alta (Cruzado)', 'Ombros', NOW()),
        ('Crucifixo Invertido na Polia Média (Cruzado)', 'Ombros', NOW()),
        ('Crucifixo Invertido na Polia Unilateral', 'Ombros', NOW()),
        ('Face Pull na Polia com Corda', 'Ombros', NOW()),
        ('Face Pull Ajoelhado na Polia', 'Ombros', NOW()),
        ('Face Pull Sentado na Polia', 'Ombros', NOW()),
        ('Face Pull com Elástico', 'Ombros', NOW()),
        ('Remada Aberta para Deltoide Posterior com Halteres', 'Ombros', NOW()),
        ('Remada Aberta para Deltoide Posterior na Polia', 'Ombros', NOW()),
        ('Remada Aberta no TRX (Deltoide Posterior)', 'Ombros', NOW()),
        ('Extensão Horizontal de Ombro com Elástico (Band Pull-Apart)', 'Ombros', NOW()),
        ('Elevação W no Banco Inclinado', 'Ombros', NOW()),
        ('Balanço Posterior com Halteres (Rear Delt Swings)', 'Ombros', NOW()),
        ('Rotação Externa de Ombro na Polia', 'Ombros', NOW()),
        ('Rotação Interna de Ombro na Polia', 'Ombros', NOW()),
        ('Rotação Externa de Ombro 90° na Polia', 'Ombros', NOW()),
        ('Rotação Externa de Ombro com Halter (Deitado de Lado)', 'Ombros', NOW()),
        ('Rotação Externa de Ombro com Halter (Sentado no Joelho)', 'Ombros', NOW()),
        ('Rotação Externa de Ombro com Elástico', 'Ombros', NOW()),
        ('Rotação Interna de Ombro com Elástico', 'Ombros', NOW()),
        ('Cuban Press com Halteres', 'Ombros', NOW()),
        ('Serrátil Punch na Polia / Elástico', 'Ombros', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Bíceps
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Rosca Martelo', 'Bíceps', NOW()),
        ('Rosca Direta com Barra Reta', 'Bíceps', NOW()),
        ('Rosca Direta com Barra W', 'Bíceps', NOW()),
        ('Rosca Direta Pegada Aberta com Barra', 'Bíceps', NOW()),
        ('Rosca Direta Pegada Fechada com Barra', 'Bíceps', NOW()),
        ('Rosca Direta com Halteres', 'Bíceps', NOW()),
        ('Rosca Direta na Polia Baixa (Barra Reta)', 'Bíceps', NOW()),
        ('Rosca Direta na Polia Baixa (Barra W)', 'Bíceps', NOW()),
        ('Rosca Direta na Máquina', 'Bíceps', NOW()),
        ('Rosca Direta com Elástico', 'Bíceps', NOW()),
        ('Rosca Direta Estrita na Parede (Strict Curl)', 'Bíceps', NOW()),
        ('Rosca Alternada com Halteres em Pé', 'Bíceps', NOW()),
        ('Rosca Alternada com Halteres Sentado', 'Bíceps', NOW()),
        ('Rosca Simultânea com Halteres Sentado', 'Bíceps', NOW()),
        ('Rosca Martelo Alternada com Halteres', 'Bíceps', NOW()),
        ('Rosca Martelo Cruzada (Pinwheel Curl)', 'Bíceps', NOW()),
        ('Rosca Martelo na Polia com Corda', 'Bíceps', NOW()),
        ('Rosca Martelo Unilateral na Polia', 'Bíceps', NOW()),
        ('Rosca Martelo no Banco Scott', 'Bíceps', NOW()),
        ('Rosca Martelo no Banco Inclinado', 'Bíceps', NOW()),
        ('Rosca Martelo com Barra H (Romana)', 'Bíceps', NOW()),
        ('Rosca Martelo com Elástico', 'Bíceps', NOW()),
        ('Rosca Scott com Barra W', 'Bíceps', NOW()),
        ('Rosca Scott com Barra Reta', 'Bíceps', NOW()),
        ('Rosca Scott com Halteres', 'Bíceps', NOW()),
        ('Rosca Scott Unilateral com Halter', 'Bíceps', NOW()),
        ('Rosca Scott na Máquina', 'Bíceps', NOW()),
        ('Rosca Scott na Polia', 'Bíceps', NOW()),
        ('Rosca Scott Unilateral na Polia', 'Bíceps', NOW()),
        ('Rosca Concentrada com Halter', 'Bíceps', NOW()),
        ('Rosca Concentrada na Polia', 'Bíceps', NOW()),
        ('Rosca Concentrada em Pé Inclinada (Arnold Curl)', 'Bíceps', NOW()),
        ('Rosca no Banco Inclinado com Halteres (45°)', 'Bíceps', NOW()),
        ('Rosca no Banco Inclinado Alternada com Halteres', 'Bíceps', NOW()),
        ('Rosca Spider com Barra W', 'Bíceps', NOW()),
        ('Rosca Spider com Barra Reta', 'Bíceps', NOW()),
        ('Rosca Spider com Halteres', 'Bíceps', NOW()),
        ('Rosca Spider na Polia', 'Bíceps', NOW()),
        ('Rosca Bayesian na Polia (Unilateral)', 'Bíceps', NOW()),
        ('Rosca Bayesian na Polia (Bilateral)', 'Bíceps', NOW()),
        ('Rosca Unilateral na Polia Baixa', 'Bíceps', NOW()),
        ('Rosca Duplo Bíceps na Polia Alta (Hércules)', 'Bíceps', NOW()),
        ('Rosca Unilateral na Polia Alta', 'Bíceps', NOW()),
        ('Rosca Drag Curl com Barra', 'Bíceps', NOW()),
        ('Rosca Drag Curl com Halteres', 'Bíceps', NOW()),
        ('Rosca Drag Curl no Smith', 'Bíceps', NOW()),
        ('Rosca 21 com Barra', 'Bíceps', NOW()),
        ('Rosca 21 com Halteres', 'Bíceps', NOW()),
        ('Rosca Zottman com Halteres', 'Bíceps', NOW()),
        ('Rosca Waiter Curl com Halter', 'Bíceps', NOW()),
        ('Rosca com Anilha', 'Bíceps', NOW()),
        ('Rosca no TRX', 'Bíceps', NOW()),
        ('Rosca nas Argolas (Pelican Curl)', 'Bíceps', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Tríceps
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Triceps Francês na Polia', 'Tríceps', NOW()),
        ('Tríceps Pulley com Barra Reta', 'Tríceps', NOW()),
        ('Tríceps Pulley com Barra V', 'Tríceps', NOW()),
        ('Tríceps Pulley com Barra W', 'Tríceps', NOW()),
        ('Tríceps Pulley com Corda', 'Tríceps', NOW()),
        ('Tríceps Corda no Cross', 'Tríceps', NOW()),
        ('Tríceps Pulley Pegada Supinada (Inversa)', 'Tríceps', NOW()),
        ('Tríceps Pulley Unilateral (Pronado)', 'Tríceps', NOW()),
        ('Tríceps Pulley Unilateral (Supinado)', 'Tríceps', NOW()),
        ('Tríceps Pulley Unilateral (Neutro / Sem Acessório)', 'Tríceps', NOW()),
        ('Tríceps Pulley Cruzado na Polia Alta (Crossbody)', 'Tríceps', NOW()),
        ('Tríceps Pulley com Costas Apoiadas no Banco', 'Tríceps', NOW()),
        ('Tríceps Francês na Polia com Corda', 'Tríceps', NOW()),
        ('Tríceps Francês na Polia Unilateral', 'Tríceps', NOW()),
        ('Tríceps Francês na Polia com Barra W', 'Tríceps', NOW()),
        ('Tríceps Francês Ajoelhado na Polia', 'Tríceps', NOW()),
        ('Tríceps Katana na Polia', 'Tríceps', NOW()),
        ('Tríceps Francês com Halter (Bilateral Sentado)', 'Tríceps', NOW()),
        ('Tríceps Francês com Halter (Bilateral em Pé)', 'Tríceps', NOW()),
        ('Tríceps Francês Unilateral com Halter', 'Tríceps', NOW()),
        ('Tríceps Francês Sentado com Barra W', 'Tríceps', NOW()),
        ('Tríceps Francês em Pé com Barra W', 'Tríceps', NOW()),
        ('Tríceps Francês com Barra H (Romana)', 'Tríceps', NOW()),
        ('Tríceps Francês com Anilha', 'Tríceps', NOW()),
        ('Tríceps Testa com Barra W', 'Tríceps', NOW()),
        ('Tríceps Testa com Barra Reta', 'Tríceps', NOW()),
        ('Tríceps Testa com Barra H (Romana)', 'Tríceps', NOW()),
        ('Tríceps Testa com Halteres', 'Tríceps', NOW()),
        ('Tríceps Testa Unilateral com Halter', 'Tríceps', NOW()),
        ('Tríceps Testa no Banco Inclinado', 'Tríceps', NOW()),
        ('Tríceps Testa no Banco Declinado', 'Tríceps', NOW()),
        ('Tríceps Testa na Polia Baixa', 'Tríceps', NOW()),
        ('Tríceps Testa na Polia Alta', 'Tríceps', NOW()),
        ('Tríceps JM Press com Barra', 'Tríceps', NOW()),
        ('Tríceps JM Press no Smith', 'Tríceps', NOW()),
        ('Tríceps Tate Press com Halteres', 'Tríceps', NOW()),
        ('Tríceps PJR Pullover com Halter', 'Tríceps', NOW()),
        ('Tríceps Coice com Halter (Unilateral)', 'Tríceps', NOW()),
        ('Tríceps Coice com Halteres (Bilateral)', 'Tríceps', NOW()),
        ('Tríceps Coice no Banco Inclinado com Halteres', 'Tríceps', NOW()),
        ('Tríceps Coice na Polia (Unilateral)', 'Tríceps', NOW()),
        ('Tríceps Coice na Polia com Corda', 'Tríceps', NOW()),
        ('Supino Fechado com Barra', 'Tríceps', NOW()),
        ('Supino Fechado no Smith', 'Tríceps', NOW()),
        ('Supino Fechado com Halteres', 'Tríceps', NOW()),
        ('Mergulho nas Paralelas (Foco Tríceps)', 'Tríceps', NOW()),
        ('Mergulho no Graviton (Foco Tríceps)', 'Tríceps', NOW()),
        ('Tríceps Banco (Mergulho no Banco)', 'Tríceps', NOW()),
        ('Tríceps Banco com Sobrecarga', 'Tríceps', NOW()),
        ('Tríceps Máquina (Extensão de Tríceps)', 'Tríceps', NOW()),
        ('Tríceps Máquina (Mergulho Sentado)', 'Tríceps', NOW()),
        ('Tríceps Articulado (Dip Machine)', 'Tríceps', NOW()),
        ('Flexão Diamante (Fechada)', 'Tríceps', NOW()),
        ('Extensão de Tríceps no TRX', 'Tríceps', NOW()),
        ('Extensão de Tríceps Peso Corporal na Barra', 'Tríceps', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Antebraço
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Rosca Inversa com Barra Reta', 'Antebraço', NOW()),
        ('Rosca Inversa com Barra W', 'Antebraço', NOW()),
        ('Rosca Inversa com Halteres', 'Antebraço', NOW()),
        ('Rosca Inversa na Polia Baixa', 'Antebraço', NOW()),
        ('Rosca Inversa Unilateral na Polia', 'Antebraço', NOW()),
        ('Rosca Inversa no Banco Scott', 'Antebraço', NOW()),
        ('Rosca de Punho com Barra (Flexão de Punho)', 'Antebraço', NOW()),
        ('Rosca de Punho com Halteres', 'Antebraço', NOW()),
        ('Rosca de Punho Unilateral com Halter', 'Antebraço', NOW()),
        ('Rosca de Punho Atrás das Costas com Barra', 'Antebraço', NOW()),
        ('Rosca de Punho no Smith', 'Antebraço', NOW()),
        ('Rosca de Punho na Polia Baixa', 'Antebraço', NOW()),
        ('Rosca de Punho Inversa com Barra (Extensão de Punho)', 'Antebraço', NOW()),
        ('Rosca de Punho Inversa com Halteres', 'Antebraço', NOW()),
        ('Rosca de Punho Inversa Unilateral com Halter', 'Antebraço', NOW()),
        ('Rosca de Punho Inversa na Polia Baixa', 'Antebraço', NOW()),
        ('Rolo de Punho (Wrist Roller)', 'Antebraço', NOW()),
        ('Desvio Radial com Halter', 'Antebraço', NOW()),
        ('Desvio Ulnar com Halter', 'Antebraço', NOW()),
        ('Pronação e Supinação de Antebraço com Halter', 'Antebraço', NOW()),
        ('Caminhada do Fazendeiro (Farmer''s Walk)', 'Antebraço', NOW()),
        ('Sustentação na Barra Fixa (Dead Hang)', 'Antebraço', NOW()),
        ('Sustentação na Barra Fixa com Toalha', 'Antebraço', NOW()),
        ('Sustentação de Anilhas em Pinça (Plate Pinch)', 'Antebraço', NOW()),
        ('Sustentação com Barra Pesada (Barbell Hold)', 'Antebraço', NOW()),
        ('Hand Grip (Aperto de Mão)', 'Antebraço', NOW()),
        ('Rosca de Dedos com Barra (Finger Curl)', 'Antebraço', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Quadríceps
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Agachamento com Halter', 'Quadríceps', NOW()),
        ('Cadeira Extensora', 'Quadríceps', NOW()),
        ('Agachamento Livre com Barra (High Bar)', 'Quadríceps', NOW()),
        ('Agachamento Livre com Barra (Low Bar)', 'Quadríceps', NOW()),
        ('Agachamento Frontal com Barra (Front Squat)', 'Quadríceps', NOW()),
        ('Agachamento Zercher', 'Quadríceps', NOW()),
        ('Agachamento com Barra Safety (SSB)', 'Quadríceps', NOW()),
        ('Agachamento no Smith', 'Quadríceps', NOW()),
        ('Agachamento no Smith com Pés à Frente', 'Quadríceps', NOW()),
        ('Agachamento Hack (Máquina)', 'Quadríceps', NOW()),
        ('Agachamento Hack Reverso (Invertido)', 'Quadríceps', NOW()),
        ('Agachamento Hack com Barra', 'Quadríceps', NOW()),
        ('Agachamento Pendular (Pendulum Squat)', 'Quadríceps', NOW()),
        ('Agachamento V-Squat', 'Quadríceps', NOW()),
        ('Agachamento Belt Squat', 'Quadríceps', NOW()),
        ('Agachamento Goblet (Halter ou Kettlebell)', 'Quadríceps', NOW()),
        ('Agachamento com Dois Halteres', 'Quadríceps', NOW()),
        ('Agachamento Sumô com Barra', 'Quadríceps', NOW()),
        ('Agachamento Sumô com Halter', 'Quadríceps', NOW()),
        ('Agachamento Sumô com Kettlebell', 'Quadríceps', NOW()),
        ('Agachamento Sumô no Smith', 'Quadríceps', NOW()),
        ('Agachamento Sumô no Step (com Déficit)', 'Quadríceps', NOW()),
        ('Mini Sumô com Halter', 'Quadríceps', NOW()),
        ('Agachamento Búlgaro com Halteres', 'Quadríceps', NOW()),
        ('Agachamento Búlgaro com Barra', 'Quadríceps', NOW()),
        ('Agachamento Búlgaro no Smith', 'Quadríceps', NOW()),
        ('Agachamento Búlgaro Peso Corporal', 'Quadríceps', NOW()),
        ('Agachamento Búlgaro no Déficit', 'Quadríceps', NOW()),
        ('Agachamento Split (Afundo Estático)', 'Quadríceps', NOW()),
        ('Agachamento Split ATG (Joelhos à Frente)', 'Quadríceps', NOW()),
        ('Agachamento Sissy (Máquina / Apoio)', 'Quadríceps', NOW()),
        ('Agachamento Sissy Livre', 'Quadríceps', NOW()),
        ('Agachamento Pistol (Unilateral)', 'Quadríceps', NOW()),
        ('Agachamento Camarão (Shrimp Squat)', 'Quadríceps', NOW()),
        ('Agachamento Skater (Skater Squat)', 'Quadríceps', NOW()),
        ('Agachamento com Salto (Jump Squat)', 'Quadríceps', NOW()),
        ('Agachamento Isométrico na Parede (Wall Sit)', 'Quadríceps', NOW()),
        ('Agachamento Peso Corporal (Air Squat)', 'Quadríceps', NOW()),
        ('Agachamento com Pausa', 'Quadríceps', NOW()),
        ('Agachamento Caixa (Box Squat)', 'Quadríceps', NOW()),
        ('Agachamento Overhead (Acima da Cabeça)', 'Quadríceps', NOW()),
        ('Agachamento Landmine', 'Quadríceps', NOW()),
        ('Agachamento na Polia Baixa', 'Quadríceps', NOW()),
        ('Agachamento com Barra Hexagonal (Trap Bar)', 'Quadríceps', NOW()),
        ('Agachamento Ciclista (Calcanhares Elevados)', 'Quadríceps', NOW()),
        ('Agachamento no TRX', 'Quadríceps', NOW()),
        ('Leg Press 45°', 'Quadríceps', NOW()),
        ('Leg Press 45° Unilateral', 'Quadríceps', NOW()),
        ('Leg Press 45° Pés Baixos (Foco Quadríceps)', 'Quadríceps', NOW()),
        ('Leg Press 45° Pés Altos', 'Quadríceps', NOW()),
        ('Leg Press 45° Pés Afastados (Sumô)', 'Quadríceps', NOW()),
        ('Leg Press Horizontal', 'Quadríceps', NOW()),
        ('Leg Press Horizontal Unilateral', 'Quadríceps', NOW()),
        ('Leg Press Vertical', 'Quadríceps', NOW()),
        ('Leg Press Articulado (Iso-Lateral)', 'Quadríceps', NOW()),
        ('Afundo com Halteres', 'Quadríceps', NOW()),
        ('Afundo com Barra', 'Quadríceps', NOW()),
        ('Afundo no Smith', 'Quadríceps', NOW()),
        ('Afundo no Déficit (Step)', 'Quadríceps', NOW()),
        ('Avanço (Passada) com Halteres', 'Quadríceps', NOW()),
        ('Avanço (Passada) com Barra', 'Quadríceps', NOW()),
        ('Avanço (Passada) Peso Corporal', 'Quadríceps', NOW()),
        ('Avanço (Passada) com Salto (Jumping Lunge)', 'Quadríceps', NOW()),
        ('Recuo (Afundo Reverso) com Halteres', 'Quadríceps', NOW()),
        ('Recuo (Afundo Reverso) com Barra', 'Quadríceps', NOW()),
        ('Recuo (Afundo Reverso) no Smith', 'Quadríceps', NOW()),
        ('Recuo (Afundo Reverso) no Déficit', 'Quadríceps', NOW()),
        ('Afundo Lateral (Side Lunge)', 'Quadríceps', NOW()),
        ('Agachamento Cossaco (Cossack Squat)', 'Quadríceps', NOW()),
        ('Afundo Cruzado (Curtsy Lunge)', 'Quadríceps', NOW()),
        ('Subida no Banco (Step-Up) com Halteres', 'Quadríceps', NOW()),
        ('Subida no Banco (Step-Up) com Barra', 'Quadríceps', NOW()),
        ('Subida no Banco Lateral', 'Quadríceps', NOW()),
        ('Poliquin Step-Up', 'Quadríceps', NOW()),
        ('Cadeira Extensora Unilateral', 'Quadríceps', NOW()),
        ('Extensão de Joelho na Polia', 'Quadríceps', NOW()),
        ('Extensão de Joelho com Caneleira', 'Quadríceps', NOW()),
        ('Extensão de Joelho com Elástico', 'Quadríceps', NOW()),
        ('Extensão Nórdica Reversa (Reverse Nordic Curl)', 'Quadríceps', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Posterior de Coxa
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Cadeira Flexora', 'Posterior de Coxa', NOW()),
        ('Stiff com Halteres', 'Posterior de Coxa', NOW()),
        ('Cadeira Flexora Unilateral', 'Posterior de Coxa', NOW()),
        ('Mesa Flexora', 'Posterior de Coxa', NOW()),
        ('Mesa Flexora Unilateral', 'Posterior de Coxa', NOW()),
        ('Flexora em Pé (Unilateral na Máquina)', 'Posterior de Coxa', NOW()),
        ('Flexora Vertical (Ajoelhada)', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho na Polia Baixa', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho com Caneleira', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho com Halter entre os Pés', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho na Bola Suíça', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho Unilateral na Bola Suíça', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho no TRX', 'Posterior de Coxa', NOW()),
        ('Flexão de Joelho Deslizante (Slider Leg Curl)', 'Posterior de Coxa', NOW()),
        ('Flexão Nórdica (Nordic Hamstring Curl)', 'Posterior de Coxa', NOW()),
        ('Flexão Nórdica Assistida com Elástico', 'Posterior de Coxa', NOW()),
        ('Glute Ham Raise (GHR)', 'Posterior de Coxa', NOW()),
        ('Stiff com Barra', 'Posterior de Coxa', NOW()),
        ('Stiff no Smith', 'Posterior de Coxa', NOW()),
        ('Stiff na Polia Baixa', 'Posterior de Coxa', NOW()),
        ('Stiff Unilateral com Halter', 'Posterior de Coxa', NOW()),
        ('Stiff Unilateral com Barra', 'Posterior de Coxa', NOW()),
        ('Stiff Unilateral com Kettlebell', 'Posterior de Coxa', NOW()),
        ('Stiff no Déficit (sobre Step)', 'Posterior de Coxa', NOW()),
        ('Stiff B-Stance com Halteres', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Convencional', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Sumô', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Romeno (RDL) com Barra', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Romeno (RDL) com Halteres', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Romeno (RDL) no Smith', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Romeno B-Stance', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra com Barra Hexagonal (Trap Bar)', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra no Déficit', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra com Halteres', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra com Kettlebell', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra com Pausa', 'Posterior de Coxa', NOW()),
        ('Levantamento Terra Unilateral (Single-Leg Deadlift)', 'Posterior de Coxa', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Glúteos
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Cadeira Abdutora', 'Glúteos', NOW()),
        ('Elevação Pélvica', 'Glúteos', NOW()),
        ('Elevação Pélvica com Barra', 'Glúteos', NOW()),
        ('Elevação Pélvica na Máquina', 'Glúteos', NOW()),
        ('Elevação Pélvica no Smith', 'Glúteos', NOW()),
        ('Elevação Pélvica com Halter', 'Glúteos', NOW()),
        ('Elevação Pélvica Unilateral', 'Glúteos', NOW()),
        ('Elevação Pélvica B-Stance', 'Glúteos', NOW()),
        ('Elevação Pélvica com Mini Band', 'Glúteos', NOW()),
        ('Elevação Pélvica na Cadeira Extensora', 'Glúteos', NOW()),
        ('Elevação Pélvica na Polia (com Cinto)', 'Glúteos', NOW()),
        ('Ponte de Glúteo no Solo (Glute Bridge)', 'Glúteos', NOW()),
        ('Ponte de Glúteo com Barra', 'Glúteos', NOW()),
        ('Ponte de Glúteo com Halter', 'Glúteos', NOW()),
        ('Ponte de Glúteo Unilateral', 'Glúteos', NOW()),
        ('Ponte de Glúteo Sapinho (Frog Pump)', 'Glúteos', NOW()),
        ('Ponte de Glúteo com Pés Elevados', 'Glúteos', NOW()),
        ('Ponte de Glúteo Marchando (Glute Bridge March)', 'Glúteos', NOW()),
        ('Ponte de Glúteo na Bola Suíça', 'Glúteos', NOW()),
        ('Cadeira Abdutora Inclinada à Frente', 'Glúteos', NOW()),
        ('Cadeira Abdutora em Pé (Máquina)', 'Glúteos', NOW()),
        ('Abdução de Quadril na Polia (em Pé)', 'Glúteos', NOW()),
        ('Abdução de Quadril na Polia (Deitada)', 'Glúteos', NOW()),
        ('Abdução de Quadril com Caneleira (Deitada de Lado)', 'Glúteos', NOW()),
        ('Abdução de Quadril em Pé com Caneleira', 'Glúteos', NOW()),
        ('Abdução de Quadril com Mini Band (Clamshell / Ostra)', 'Glúteos', NOW()),
        ('Abdução de Quadril em Pé com Mini Band', 'Glúteos', NOW()),
        ('Caminhada Lateral com Mini Band (Monster Walk)', 'Glúteos', NOW()),
        ('Abdução de Quadril em Prancha Lateral', 'Glúteos', NOW()),
        ('Glúteo Coice na Polia (Extensão de Quadril)', 'Glúteos', NOW()),
        ('Glúteo Coice Diagonal na Polia (45°)', 'Glúteos', NOW()),
        ('Glúteo Coice na Polia em 4 Apoios', 'Glúteos', NOW()),
        ('Glúteo Coice na Máquina', 'Glúteos', NOW()),
        ('Glúteo Coice Vertical na Máquina (Standing Glute Kickback)', 'Glúteos', NOW()),
        ('Glúteo Coice em 4 Apoios com Caneleira (Perna Estendida)', 'Glúteos', NOW()),
        ('Glúteo Coice em 4 Apoios com Caneleira (Joelho Flexionado)', 'Glúteos', NOW()),
        ('Glúteo Coice no Smith (4 Apoios)', 'Glúteos', NOW()),
        ('Glúteo Coice no Graviton', 'Glúteos', NOW()),
        ('Extensão de Quadril no Banco Romano (Foco Glúteo)', 'Glúteos', NOW()),
        ('Pull-through na Polia Baixa', 'Glúteos', NOW()),
        ('Hidrante em 4 Apoios (Fire Hydrant)', 'Glúteos', NOW()),
        ('Hidrante com Caneleira / Mini Band', 'Glúteos', NOW()),
        ('Step-Up Alto para Glúteo', 'Glúteos', NOW()),
        ('Agachamento Sumô na Polia Baixa', 'Glúteos', NOW()),
        ('Elevação de Quadril Reversa no Banco (Frog Reverse Hyper)', 'Glúteos', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Adutores
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Cadeira Adutora', 'Adutores', NOW()),
        ('Cadeira Adutora Unilateral', 'Adutores', NOW()),
        ('Adução de Quadril na Polia Baixa (em Pé)', 'Adutores', NOW()),
        ('Adução de Quadril com Caneleira (Deitado de Lado)', 'Adutores', NOW()),
        ('Adução de Quadril com Elástico', 'Adutores', NOW()),
        ('Adução Isométrica com Bola entre os Joelhos', 'Adutores', NOW()),
        ('Prancha Copenhagen (Adução Isométrica)', 'Adutores', NOW()),
        ('Prancha Copenhagen Dinâmica', 'Adutores', NOW()),
        ('Deslizamento Lateral de Adutores (Slider Adduction)', 'Adutores', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Panturrilha
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Panturrilha Sentado', 'Panturrilha', NOW()),
        ('Panturrilha Sentado com Barra nos Joelhos', 'Panturrilha', NOW()),
        ('Panturrilha Sentado com Halteres nos Joelhos', 'Panturrilha', NOW()),
        ('Panturrilha Sentado no Smith', 'Panturrilha', NOW()),
        ('Panturrilha em Pé na Máquina', 'Panturrilha', NOW()),
        ('Panturrilha em Pé Unilateral na Máquina', 'Panturrilha', NOW()),
        ('Panturrilha em Pé no Smith', 'Panturrilha', NOW()),
        ('Panturrilha em Pé Livre (no Step)', 'Panturrilha', NOW()),
        ('Panturrilha em Pé Unilateral com Halter (no Step)', 'Panturrilha', NOW()),
        ('Panturrilha em Pé Unilateral Peso Corporal', 'Panturrilha', NOW()),
        ('Panturrilha no Leg Press 45°', 'Panturrilha', NOW()),
        ('Panturrilha no Leg Press 45° Unilateral', 'Panturrilha', NOW()),
        ('Panturrilha no Leg Press Horizontal', 'Panturrilha', NOW()),
        ('Panturrilha no Hack', 'Panturrilha', NOW()),
        ('Panturrilha Burrinho (Donkey Calf Raise)', 'Panturrilha', NOW()),
        ('Panturrilha Burrinho na Máquina', 'Panturrilha', NOW()),
        ('Panturrilha com Barra nas Costas', 'Panturrilha', NOW()),
        ('Flexão Dorsal de Tornozelo na Parede (Tibial Anterior)', 'Panturrilha', NOW()),
        ('Flexão Dorsal com Barra Tibial (Tib Bar)', 'Panturrilha', NOW()),
        ('Flexão Dorsal com Elástico / Polia', 'Panturrilha', NOW()),
        ('Caminhada na Ponta dos Pés com Halteres', 'Panturrilha', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Abdômen
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Prancha Frontal', 'Abdômen', NOW()),
        ('Prancha Lateral', 'Abdômen', NOW()),
        ('Abdominal Supra no Solo (Crunch)', 'Abdômen', NOW()),
        ('Abdominal Supra Pernas Elevadas (90°)', 'Abdômen', NOW()),
        ('Abdominal Supra na Bola Suíça', 'Abdômen', NOW()),
        ('Abdominal Supra na Polia Alta (Crunch com Corda)', 'Abdômen', NOW()),
        ('Abdominal Supra Ajoelhado na Polia', 'Abdômen', NOW()),
        ('Abdominal Supra na Máquina', 'Abdômen', NOW()),
        ('Abdominal Supra no Banco Declinado', 'Abdômen', NOW()),
        ('Abdominal Supra com Anilha', 'Abdômen', NOW()),
        ('Abdominal Remador', 'Abdômen', NOW()),
        ('Abdominal Canivete (V-Up)', 'Abdômen', NOW()),
        ('Abdominal Canivete Alternado', 'Abdômen', NOW()),
        ('Abdominal Borboleta (Sit-up)', 'Abdômen', NOW()),
        ('Abdominal Sit-up no Banco Declinado', 'Abdômen', NOW()),
        ('Abdominal GHD (Sit-up no GHD)', 'Abdômen', NOW()),
        ('Abdominal Toque nos Pés (Toe Touch)', 'Abdômen', NOW()),
        ('Abdominal Toque no Calcanhar (Heel Tap)', 'Abdômen', NOW()),
        ('Abdominal Dead Bug (Inseto Morto)', 'Abdômen', NOW()),
        ('Abdominal Hollow Hold (Canoa)', 'Abdômen', NOW()),
        ('Abdominal Hollow Rock', 'Abdômen', NOW()),
        ('L-Sit na Paralela / Solo', 'Abdômen', NOW()),
        ('Abdominal Infra no Solo (Elevação de Pernas)', 'Abdômen', NOW()),
        ('Abdominal Infra no Banco', 'Abdômen', NOW()),
        ('Abdominal Infra no Banco Declinado', 'Abdômen', NOW()),
        ('Abdominal Infra na Paralela (Elevação de Pernas)', 'Abdômen', NOW()),
        ('Abdominal Infra na Paralela (Elevação de Joelhos)', 'Abdômen', NOW()),
        ('Abdominal Infra na Barra Fixa (Elevação de Pernas)', 'Abdômen', NOW()),
        ('Abdominal Infra na Barra Fixa (Toes to Bar)', 'Abdômen', NOW()),
        ('Abdominal Infra na Barra Fixa (Elevação de Joelhos)', 'Abdômen', NOW()),
        ('Abdominal Infra na Alça Abdominal (Ab Straps)', 'Abdômen', NOW()),
        ('Abdominal Infra Reverso (Reverse Crunch)', 'Abdômen', NOW()),
        ('Abdominal Infra Tesoura (Flutter Kicks)', 'Abdômen', NOW()),
        ('Abdominal Infra Cruzado (Scissor Kicks)', 'Abdômen', NOW()),
        ('Abdominal Infra com Bola entre os Pés', 'Abdômen', NOW()),
        ('Abdominal Dragon Flag', 'Abdômen', NOW()),
        ('Abdominal Vela (Hip Raise no Solo)', 'Abdômen', NOW()),
        ('Abdominal Oblíquo no Solo', 'Abdômen', NOW()),
        ('Abdominal Bicicleta', 'Abdômen', NOW()),
        ('Abdominal Giro Russo (Russian Twist)', 'Abdômen', NOW()),
        ('Abdominal Giro Russo com Peso (Anilha / Medicine Ball)', 'Abdômen', NOW()),
        ('Abdominal Lenhador na Polia Alta (Woodchopper)', 'Abdômen', NOW()),
        ('Abdominal Lenhador na Polia Média', 'Abdômen', NOW()),
        ('Abdominal Lenhador na Polia Baixa', 'Abdômen', NOW()),
        ('Rotação de Tronco na Máquina (Torso Rotation)', 'Abdômen', NOW()),
        ('Flexão Lateral de Tronco com Halter', 'Abdômen', NOW()),
        ('Flexão Lateral de Tronco na Polia', 'Abdômen', NOW()),
        ('Flexão Lateral de Tronco no Banco Romano', 'Abdômen', NOW()),
        ('Abdominal Para-brisa no Solo (Windshield Wipers)', 'Abdômen', NOW()),
        ('Abdominal Para-brisa na Barra Fixa', 'Abdômen', NOW()),
        ('Landmine Twist (Rotação com Barra)', 'Abdômen', NOW()),
        ('Abdominal Estrela (Star Crunch)', 'Abdômen', NOW()),
        ('Prancha Frontal Alta (Braços Estendidos)', 'Abdômen', NOW()),
        ('Prancha Frontal com Sobrecarga', 'Abdômen', NOW()),
        ('Prancha Frontal Tocando os Ombros', 'Abdômen', NOW()),
        ('Prancha Frontal com Elevação de Perna', 'Abdômen', NOW()),
        ('Prancha Frontal na Bola Suíça (Stir the Pot)', 'Abdômen', NOW()),
        ('Prancha Frontal no TRX', 'Abdômen', NOW()),
        ('Prancha RKC', 'Abdômen', NOW()),
        ('Prancha Comando (Sobe e Desce)', 'Abdômen', NOW()),
        ('Prancha Lateral Dinâmica (Elevação de Quadril)', 'Abdômen', NOW()),
        ('Prancha Lateral com Rotação de Tronco', 'Abdômen', NOW()),
        ('Prancha Lateral Estrela', 'Abdômen', NOW()),
        ('Prancha Escalador (Mountain Climber)', 'Abdômen', NOW()),
        ('Prancha Escalador Cruzado', 'Abdômen', NOW()),
        ('Prancha Aranha (Spiderman Plank)', 'Abdômen', NOW()),
        ('Prancha Urso (Bear Plank)', 'Abdômen', NOW()),
        ('Prancha Reversa (Invertida)', 'Abdômen', NOW()),
        ('Roda Abdominal (Ab Wheel) Ajoelhado', 'Abdômen', NOW()),
        ('Roda Abdominal (Ab Wheel) em Pé', 'Abdômen', NOW()),
        ('Rollout com Barra', 'Abdômen', NOW()),
        ('Rollout na Bola Suíça', 'Abdômen', NOW()),
        ('Rollout no TRX', 'Abdômen', NOW()),
        ('Abdominal Jackknife no TRX', 'Abdômen', NOW()),
        ('Abdominal Jackknife na Bola Suíça', 'Abdômen', NOW()),
        ('Pallof Press na Polia (em Pé)', 'Abdômen', NOW()),
        ('Pallof Press na Polia (Ajoelhado)', 'Abdômen', NOW()),
        ('Pallof Press com Elástico', 'Abdômen', NOW()),
        ('Caminhada Unilateral com Halter (Suitcase Carry)', 'Abdômen', NOW()),
        ('Vácuo Abdominal (Stomach Vacuum)', 'Abdômen', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Pescoço
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Flexão Cervical com Peso / Elástico', 'Pescoço', NOW()),
        ('Extensão Cervical com Peso / Elástico', 'Pescoço', NOW()),
        ('Flexão Lateral Cervical com Peso / Elástico', 'Pescoço', NOW()),
        ('Isometria Cervical (4 Direções)', 'Pescoço', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Cardio
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Esteira (Caminhada)', 'Cardio', NOW()),
        ('Esteira (Caminhada Inclinada)', 'Cardio', NOW()),
        ('Esteira (Trote / Corrida Leve)', 'Cardio', NOW()),
        ('Esteira (Corrida Contínua)', 'Cardio', NOW()),
        ('Esteira (HIIT / Tiros)', 'Cardio', NOW()),
        ('Bicicleta Ergométrica Vertical', 'Cardio', NOW()),
        ('Bicicleta Ergométrica Horizontal', 'Cardio', NOW()),
        ('Bicicleta de Spinning', 'Cardio', NOW()),
        ('Air Bike (Assault Bike)', 'Cardio', NOW()),
        ('Elíptico (Transport)', 'Cardio', NOW()),
        ('Simulador de Escada (StairMaster)', 'Cardio', NOW()),
        ('Remo Ergométrico (Concept2)', 'Cardio', NOW()),
        ('SkiErg', 'Cardio', NOW()),
        ('Pular Corda (Simples)', 'Cardio', NOW()),
        ('Pular Corda (Double Under)', 'Cardio', NOW()),
        ('Corrida na Rua / Pista', 'Cardio', NOW()),
        ('Caminhada ao Ar Livre', 'Cardio', NOW()),
        ('Polichinelo (Jumping Jack)', 'Cardio', NOW()),
        ('Corrida Estacionária (High Knees)', 'Cardio', NOW()),
        ('Corrida com Calcanhar no Glúteo (Butt Kicks)', 'Cardio', NOW()),
        ('Sprints (Tiros de Velocidade)', 'Cardio', NOW()),
        ('Shuttle Run (Corrida Vai e Vem)', 'Cardio', NOW()),
        ('Subida de Escada', 'Cardio', NOW()),
        ('Shadow Boxing (Boxe Sombra)', 'Cardio', NOW()),
        ('Saco de Pancada (Heavy Bag)', 'Cardio', NOW()),
        ('Natação', 'Cardio', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Funcional / LPO
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Arremesso Olímpico (Clean & Jerk)', 'Funcional / LPO', NOW()),
        ('Arranque Olímpico (Snatch)', 'Funcional / LPO', NOW()),
        ('Clean (Agachamento)', 'Funcional / LPO', NOW()),
        ('Power Clean', 'Funcional / LPO', NOW()),
        ('Hang Clean', 'Funcional / LPO', NOW()),
        ('Hang Power Clean', 'Funcional / LPO', NOW()),
        ('Muscle Clean', 'Funcional / LPO', NOW()),
        ('Clean Pull (Puxada de Arremesso)', 'Funcional / LPO', NOW()),
        ('Snatch (Agachamento)', 'Funcional / LPO', NOW()),
        ('Power Snatch', 'Funcional / LPO', NOW()),
        ('Hang Snatch', 'Funcional / LPO', NOW()),
        ('Hang Power Snatch', 'Funcional / LPO', NOW()),
        ('Muscle Snatch', 'Funcional / LPO', NOW()),
        ('Snatch Pull (Puxada de Arranque)', 'Funcional / LPO', NOW()),
        ('Snatch Balance', 'Funcional / LPO', NOW()),
        ('Push Jerk', 'Funcional / LPO', NOW()),
        ('Split Jerk', 'Funcional / LPO', NOW()),
        ('Sumo Deadlift High Pull', 'Funcional / LPO', NOW()),
        ('Thruster com Barra', 'Funcional / LPO', NOW()),
        ('Thruster com Halteres', 'Funcional / LPO', NOW()),
        ('Thruster com Kettlebells', 'Funcional / LPO', NOW()),
        ('Cluster com Barra', 'Funcional / LPO', NOW()),
        ('Kettlebell Swing Russo', 'Funcional / LPO', NOW()),
        ('Kettlebell Swing Americano', 'Funcional / LPO', NOW()),
        ('Kettlebell Swing Unilateral', 'Funcional / LPO', NOW()),
        ('Kettlebell Clean', 'Funcional / LPO', NOW()),
        ('Kettlebell Snatch', 'Funcional / LPO', NOW()),
        ('Kettlebell Clean & Press', 'Funcional / LPO', NOW()),
        ('Kettlebell Windmill', 'Funcional / LPO', NOW()),
        ('Kettlebell Halo', 'Funcional / LPO', NOW()),
        ('Levantamento Turco (Turkish Get-Up)', 'Funcional / LPO', NOW()),
        ('Burpee', 'Funcional / LPO', NOW()),
        ('Burpee com Flexão', 'Funcional / LPO', NOW()),
        ('Burpee sobre a Barra (Bar Facing Burpee)', 'Funcional / LPO', NOW()),
        ('Burpee com Salto na Caixa (Burpee Box Jump)', 'Funcional / LPO', NOW()),
        ('Salto na Caixa (Box Jump)', 'Funcional / LPO', NOW()),
        ('Subida e Descida na Caixa (Box Step-Over)', 'Funcional / LPO', NOW()),
        ('Salto Horizontal (Broad Jump)', 'Funcional / LPO', NOW()),
        ('Salto Vertical (Tuck Jump)', 'Funcional / LPO', NOW()),
        ('Salto Lateral (Skater Jump)', 'Funcional / LPO', NOW()),
        ('Salto em Profundidade (Depth Jump)', 'Funcional / LPO', NOW()),
        ('Arremesso de Bola na Parede (Wall Ball)', 'Funcional / LPO', NOW()),
        ('Arremesso de Bola no Chão (Medicine Ball Slam)', 'Funcional / LPO', NOW()),
        ('Arremesso Lateral com Medicine Ball', 'Funcional / LPO', NOW()),
        ('Arremesso Rotacional com Medicine Ball', 'Funcional / LPO', NOW()),
        ('Corda Naval (Battle Rope) Alternada', 'Funcional / LPO', NOW()),
        ('Corda Naval (Battle Rope) Simultânea', 'Funcional / LPO', NOW()),
        ('Corda Naval (Battle Rope) Círculos', 'Funcional / LPO', NOW()),
        ('Empurrar Trenó (Sled Push / Prowler)', 'Funcional / LPO', NOW()),
        ('Puxar Trenó (Sled Pull)', 'Funcional / LPO', NOW()),
        ('Puxar Trenó de Costas (Backward Sled Drag)', 'Funcional / LPO', NOW()),
        ('Caminhada com Carga Acima da Cabeça (Overhead Carry)', 'Funcional / LPO', NOW()),
        ('Caminhada Zercher (Zercher Carry)', 'Funcional / LPO', NOW()),
        ('Caminhada com Sandbag (Sandbag Carry)', 'Funcional / LPO', NOW()),
        ('Levantamento de Sandbag ao Ombro (Sandbag to Shoulder)', 'Funcional / LPO', NOW()),
        ('Devil Press com Halteres', 'Funcional / LPO', NOW()),
        ('Man Maker com Halteres', 'Funcional / LPO', NOW()),
        ('Subida na Corda (Rope Climb)', 'Funcional / LPO', NOW()),
        ('Muscle-Up na Barra', 'Funcional / LPO', NOW()),
        ('Muscle-Up nas Argolas', 'Funcional / LPO', NOW()),
        ('Caminhada na Parada de Mão (Handstand Walk)', 'Funcional / LPO', NOW()),
        ('Caminhada do Urso (Bear Crawl)', 'Funcional / LPO', NOW()),
        ('Caminhada do Caranguejo (Crab Walk)', 'Funcional / LPO', NOW()),
        ('Inchworm (Minhoca)', 'Funcional / LPO', NOW()),
        ('Virada de Pneu (Tire Flip)', 'Funcional / LPO', NOW()),
        ('Martelada no Pneu (Sledgehammer)', 'Funcional / LPO', NOW()),
        ('Escada de Agilidade', 'Funcional / LPO', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- Mobilidade e Alongamento
    INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES
        ('Mobilidade de Tornozelo na Parede', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Tornozelo com Elástico', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Quadril 90/90', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Quadril (Maior Alongamento do Mundo)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Quadril (Sapo / Frog Stretch)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Quadril (Pombo / Pigeon Pose)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade Torácica em Quatro Apoios (Open Book)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade Torácica Deitado de Lado (Book Opener)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade Torácica Gato-Vaca (Cat-Cow)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade Torácica no Rolo de Espuma (Foam Roller)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade Torácica na Parede', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Ombro com Bastão (Pass-Through)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Ombro na Parede (Wall Slides)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Ombro (Around the World com Bastão)', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Punho em Quatro Apoios', 'Mobilidade e Alongamento', NOW()),
        ('Mobilidade de Coluna Cervical', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Peitoral na Parede / Espaldar', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Grande Dorsal (Child''s Pose)', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Grande Dorsal na Barra', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Posterior de Coxa', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Quadríceps', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Flexores do Quadril (Psoas)', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Glúteos / Piriforme', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Adutores (Borboleta)', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Panturrilha na Parede', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Lombar (Joelhos ao Peito)', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Tríceps', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Bíceps', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Antebraço', 'Mobilidade e Alongamento', NOW()),
        ('Alongamento de Trapézio e Pescoço', 'Mobilidade e Alongamento', NOW()),
        ('Liberação Miofascial com Rolo (Foam Rolling)', 'Mobilidade e Alongamento', NOW()),
        ('Liberação Miofascial Plantar com Bolinha', 'Mobilidade e Alongamento', NOW())
    ON CONFLICT ("name") DO NOTHING;

    -- =========================================================================
    -- Treino A
    -- =========================================================================
    INSERT INTO "Workout" ("name", "personal_id", "createdAt", "updatedAt")
    VALUES ('Treino A - Membros Superiores', v_personal_id, NOW(), NOW())
    RETURNING id INTO v_workout_id;

    INSERT INTO "GlobalWorkout" ("global_id", "workout_id", "assigned_at")
    VALUES (v_global_id, v_workout_id, NOW())
    ON CONFLICT ("global_id", "workout_id") DO NOTHING;

    -- Exercise: Supino Vertical
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Supino Vertical';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Supino Vertical', 'Peito', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', '1 x 15 de aquecimento. Máquina ou articulado.', 0, ARRAY[]::TEXT[]);

    -- Exercise: Fly
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Fly';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Fly', 'Peito', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', NULL, 1, ARRAY[]::TEXT[]);

    -- Exercise: Trapezio
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Trapezio';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Trapezio', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '15', NULL, 2, ARRAY[]::TEXT[]);

    -- Exercise: Desenvolvimento
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Desenvolvimento';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Desenvolvimento', 'Ombros', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', 'Máquina ou articulado.', 3, ARRAY[]::TEXT[]);

    -- Exercise: Elevação Lateral
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Elevação Lateral';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Elevação Lateral', 'Ombros', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', 'Iso de 10": Realizar isometria de 10 segundos após a última repetição de cada série.', 4, ARRAY[]::TEXT[]);

    -- Exercise: Rosca Martelo
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Rosca Martelo';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Rosca Martelo', 'Bíceps', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', NULL, 5, ARRAY[]::TEXT[]);


    -- =========================================================================
    -- Treino B
    -- =========================================================================
    INSERT INTO "Workout" ("name", "personal_id", "createdAt", "updatedAt")
    VALUES ('Treino B - Membros Inferiores', v_personal_id, NOW(), NOW())
    RETURNING id INTO v_workout_id;

    INSERT INTO "GlobalWorkout" ("global_id", "workout_id", "assigned_at")
    VALUES (v_global_id, v_workout_id, NOW())
    ON CONFLICT ("global_id", "workout_id") DO NOTHING;

    -- Cadeira Abdutora
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Cadeira Abdutora';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Cadeira Abdutora', 'Glúteos', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', '1 x 15 de aquecimento.', 0, ARRAY[]::TEXT[]);

    -- Elevação Pélvica
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Elevação Pélvica';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Elevação Pélvica', 'Glúteos', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', 'Iso de 10", com barra. Realizar com barra livre, não máquina. Isometria de 10 segundos ao final de cada série.', 1, ARRAY[]::TEXT[]);

    -- Cadeira Flexora
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Cadeira Flexora';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Cadeira Flexora', 'Posterior de Coxa', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', NULL, 2, ARRAY[]::TEXT[]);

    -- Stiff com Halteres
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Stiff com Halteres';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Stiff com Halteres', 'Posterior de Coxa', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', NULL, 3, ARRAY[]::TEXT[]);

    -- Prancha Frontal
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Prancha Frontal';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Prancha Frontal', 'Abdômen', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 5, '40', 'Segundos. Mínimo de 40".', 4, ARRAY[]::TEXT[]);


    -- =========================================================================
    -- Treino C
    -- =========================================================================
    INSERT INTO "Workout" ("name", "personal_id", "createdAt", "updatedAt")
    VALUES ('Treino C - Membros Superiores', v_personal_id, NOW(), NOW())
    RETURNING id INTO v_workout_id;

    INSERT INTO "GlobalWorkout" ("global_id", "workout_id", "assigned_at")
    VALUES (v_global_id, v_workout_id, NOW())
    ON CONFLICT ("global_id", "workout_id") DO NOTHING;

    -- Puxada Frontal Neutra
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Puxada Frontal Neutra';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Puxada Frontal Neutra', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', '1 x 15 de aquecimento. Barra romana ou unilateral.', 0, ARRAY[]::TEXT[]);

    -- Puxada Triângulo
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Puxada Triângulo';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Puxada Triângulo', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', NULL, 1, ARRAY[]::TEXT[]);

    -- Remada Aberta
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Remada Aberta';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Remada Aberta', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', NULL, 2, ARRAY[]::TEXT[]);

    -- Serrote Unilateral
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Serrote Unilateral';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Serrote Unilateral', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '10', 'Em cada lado.', 3, ARRAY[]::TEXT[]);

    -- Trapezio
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Trapezio';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Trapezio', 'Costas', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '15', NULL, 4, ARRAY[]::TEXT[]);

    -- Triceps Francês na Polia
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Triceps Francês na Polia';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Triceps Francês na Polia', 'Tríceps', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '12', 'Polia na altura da cintura.', 5, ARRAY[]::TEXT[]);


    -- =========================================================================
    -- Treino D
    -- =========================================================================
    INSERT INTO "Workout" ("name", "personal_id", "createdAt", "updatedAt")
    VALUES ('Treino D - Membros Inferiores', v_personal_id, NOW(), NOW())
    RETURNING id INTO v_workout_id;

    INSERT INTO "GlobalWorkout" ("global_id", "workout_id", "assigned_at")
    VALUES (v_global_id, v_workout_id, NOW())
    ON CONFLICT ("global_id", "workout_id") DO NOTHING;

    -- Cadeira Adutora
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Cadeira Adutora';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Cadeira Adutora', 'Adutores', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', '1 x 15 de aquecimento.', 0, ARRAY[]::TEXT[]);

    -- Agachamento com Halter
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Agachamento com Halter';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Agachamento com Halter', 'Quadríceps', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', 'Fazer 10 reps, segurar 10" de isometria e fazer mais 10 reps (totalizando 1 série).', 1, ARRAY[]::TEXT[]);

    -- Cadeira Extensora
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Cadeira Extensora';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Cadeira Extensora', 'Quadríceps', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 4, '10', NULL, 2, ARRAY[]::TEXT[]);

    -- Panturrilha Sentado
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Panturrilha Sentado';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Panturrilha Sentado', 'Panturrilha', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 3, '15', NULL, 3, ARRAY[]::TEXT[]);

    -- Prancha Lateral
    SELECT id INTO v_exercise_id FROM "Exercise" WHERE "name" = 'Prancha Lateral';
    IF NOT FOUND THEN
        INSERT INTO "Exercise" ("name", "muscleGroup", "createdAt") VALUES ('Prancha Lateral', 'Abdômen', NOW()) RETURNING id INTO v_exercise_id;
    END IF;
    INSERT INTO "WorkoutExercise" ("workoutId", "exerciseId", "sets", "reps", "observation", "order", "tags")
    VALUES (v_workout_id, v_exercise_id, 5, '30', 'Segundos. Em cada lado.', 4, ARRAY[]::TEXT[]);

END $$;
