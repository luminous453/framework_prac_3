program LegacyCSV;

{$mode objfpc}{$H+}

uses
  SysUtils, DateUtils, Unix, BaseUnix;

function GetEnvDef(const name, def: string): string;
var v: string;
begin
  v := GetEnvironmentVariable(name);
  if v = '' then Exit(def) else Exit(v);
end;

function RandFloat(minV, maxV: Double): Double;
begin
  Result := minV + Random * (maxV - minV);
end;

procedure GenerateAndCopy();
var
  outDir, fn, fullpath, pghost, pgport, pguser, pgpass, pgdb, copyCmd: string;
  f: TextFile;
  ts: string;
  i: Integer;
  timestamp: Int64;
  voltage, temp: Double;
  isActive: Boolean;
  status: string;
begin
  outDir := GetEnvDef('CSV_OUT_DIR', '/data/csv');
  ts := FormatDateTime('yyyymmdd_hhnnss', Now);
  fn := 'telemetry_' + ts + '.csv';
  fullpath := IncludeTrailingPathDelimiter(outDir) + fn;

  // write CSV with improved format
  AssignFile(f, fullpath);
  Rewrite(f);
  
  // CSV Header with all data types
  Writeln(f, 'timestamp,recorded_at,voltage,temp,is_active,status,source_file');
  
  // Generate 10 rows of telemetry data
  for i := 1 to 10 do
  begin
    // Timestamp (Unix time in seconds)
    timestamp := DateTimeToUnix(Now - (i * 0.01)); // slight time offset
    
    // Numeric values
    voltage := RandFloat(3.2, 12.6);
    temp := RandFloat(-50.0, 80.0);
    
    // Boolean (TRUE/FALSE)
    isActive := (Random(100) > 30); // 70% chance of being active
    
    // String status
    if isActive then
      status := 'NORMAL'
    else
      status := 'WARNING';
    
    // Write row: timestamp, datetime, numbers, boolean, text
    Writeln(f, 
      IntToStr(timestamp) + ',' +                                    // Timestamp
      FormatDateTime('yyyy-mm-dd hh:nn:ss', Now - (i * 0.01)) + ',' + // DateTime
      FormatFloat('0.00', voltage) + ',' +                            // Number
      FormatFloat('0.00', temp) + ',' +                               // Number
      UpperCase(BoolToStr(isActive, True)) + ',' +                    // Boolean (TRUE/FALSE)
      status + ',' +                                                   // String
      fn);                                                             // String
  end;
  
  CloseFile(f);

  // COPY into Postgres
  pghost := GetEnvDef('PGHOST', 'db');
  pgport := GetEnvDef('PGPORT', '5432');
  pguser := GetEnvDef('PGUSER', 'monouser');
  pgpass := GetEnvDef('PGPASSWORD', 'monopass');
  pgdb   := GetEnvDef('PGDATABASE', 'monolith');

  // Use psql with COPY FROM PROGRAM for simplicity
  // Here we call psql reading from file
  copyCmd := 'PGPASSWORD=' + pgpass + ' psql -h ' + pghost + ' -p ' + pgport + ' -U ' + pguser + ' -d ' + pgdb + 
             ' -c "\copy telemetry_legacy(timestamp, recorded_at, voltage, temp, is_active, status, source_file) FROM ''' + fullpath + ''' WITH (FORMAT csv, HEADER true)"';
  // Execute
  FpSystem(copyCmd);
end;

var period: Integer;
begin
  Randomize;
  period := StrToIntDef(GetEnvDef('GEN_PERIOD_SEC', '300'), 300);
  while True do
  begin
    try
      GenerateAndCopy();
    except
      on E: Exception do
        WriteLn('Legacy error: ', E.Message);
    end;
    Sleep(period * 1000);
  end;
end.
