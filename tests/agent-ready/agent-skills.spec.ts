  import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { describe, expect, it } from 'vitest';

describe('Agent Skills Discovery Index', () => {
  it('mantém digest sha256 íntegro para todas as skills publicadas', () => {
    const publicDir = resolve(process.cwd(), 'public');
    const indexPath = resolve(publicDir, '.well-known/agent-skills/index.json');
    const index = JSON.parse(readFileSync(indexPath, 'utf-8')) as {
      $schema: string;
      skills: Array<{
        name: string;
        type: string;
        description: string;
        url: string;
        digest: string;
      }>;
    };

    expect(index.$schema).toBe('https://schemas.agentskills.io/discovery/0.2.0/schema.json');
    expect(index.skills.length).toBeGreaterThan(0);

    for (const skill of index.skills) {
      const skillFilePath = resolve(publicDir, skill.url.replace(/^\//, ''));
      const content = readFileSync(skillFilePath);
      const expectedDigest = `sha256:${createHash('sha256').update(content).digest('hex')}`;
      expect(skill.digest).toBe(expectedDigest);
    }
  });
});
