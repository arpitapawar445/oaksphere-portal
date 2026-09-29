import { assertMongoUri, describeValue, hasDatabaseName, hasMongoScheme } from '../src/database/mongo-uri';

describe('mongo-uri validation', () => {
  const SRV = 'mongodb+srv://oaksphere_app:secret@cluster0.abcde.mongodb.net/oaksphere?appName=Cluster0';
  const PLAIN = 'mongodb://127.0.0.1:27017/oaksphere';

  describe('hasMongoScheme', () => {
    it('accepts both driver schemes', () => {
      expect(hasMongoScheme(SRV)).toBe(true);
      expect(hasMongoScheme(PLAIN)).toBe(true);
      expect(hasMongoScheme('MONGODB+SRV://x/y')).toBe(true);
    });

    it('rejects a bare password and other non-URIs', () => {
      expect(hasMongoScheme('qFSCQPIswn57wUd4')).toBe(false);
      expect(hasMongoScheme('')).toBe(false);
      expect(hasMongoScheme('mongodb://')).toBe(true);
      expect(hasMongoScheme('http://localhost:27017')).toBe(false);
    });
  });

  describe('assertMongoUri', () => {
    it('passes connection strings through', () => {
      expect(() => assertMongoUri(SRV)).not.toThrow();
      expect(() => assertMongoUri(PLAIN)).not.toThrow();
    });

    it('names the fix instead of letting mongoose parse it', () => {
      expect(() => assertMongoUri('qFSCQPIswn57wUd4')).toThrow(/MONGODB_URI is not a MongoDB connection string/);
      expect(() => assertMongoUri('qFSCQPIswn57wUd4')).toThrow(/\.env/);
      expect(() => assertMongoUri('qFSCQPIswn57wUd4')).toThrow(/db:check/);
    });

    it('never echoes the value — it is a secret', () => {
      const secret = 'super-secret-password';
      let message = '';
      try {
        assertMongoUri(secret);
      } catch (error) {
        message = (error as Error).message;
      }
      expect(message).not.toContain(secret);
      expect(message).toContain(describeValue(secret));
    });
  });

  describe('hasDatabaseName', () => {
    it('detects a database name', () => {
      expect(hasDatabaseName(SRV)).toBe(true);
      expect(hasDatabaseName(PLAIN)).toBe(true);
      expect(hasDatabaseName('mongodb://user:pass@h:27017/oaksphere')).toBe(true);
    });

    it('flags the silent fallback to the "test" database', () => {
      expect(hasDatabaseName('mongodb+srv://user:pass@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority')).toBe(
        false,
      );
      expect(hasDatabaseName('mongodb+srv://user:pass@cluster0.abcde.mongodb.net')).toBe(false);
      expect(hasDatabaseName('mongodb://127.0.0.1:27017')).toBe(false);
    });

    it('does not mistake the query string for a database name', () => {
      expect(hasDatabaseName('mongodb+srv://user:pass@host/?appName=Cluster0')).toBe(false);
    });
  });
});
