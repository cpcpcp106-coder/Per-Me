-- Database nuovo e separato. Non importare i totali storici in questa tabella.
CREATE TABLE IF NOT EXISTS counters (
  metric TEXT PRIMARY KEY NOT NULL,
  value INTEGER NOT NULL CHECK(typeof(value)='integer' AND value BETWEEN 0 AND 9007199254740991)
);
CREATE TABLE IF NOT EXISTS receipts (
  id TEXT PRIMARY KEY NOT NULL,
  received_at INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload))
);
CREATE INDEX IF NOT EXISTS receipts_received_at ON receipts(received_at);
-- L'inserimento della ricevuta e tutti gli incrementi sono una sola operazione atomica.
-- Un ID già registrato non esegue nuovamente questo trigger.
CREATE TRIGGER IF NOT EXISTS apply_receipt AFTER INSERT ON receipts
BEGIN
  INSERT INTO counters(metric,value)
    SELECT value,1 FROM json_each(NEW.payload) WHERE true
    ON CONFLICT(metric) DO UPDATE SET value=counters.value+1;
END;
