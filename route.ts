import { NextRequest, NextResponse } from 'next/server';

// Import the Shadow Router (we'll need to make it work in the browser)
interface ModernizationRequest {
  legacyCode: string;
  modernCode: string;
  testInputs: any[];
}

interface ParityResult {
  timestamp: string;
  parity_status: 'MATCH' | 'DRIFT';
  legacy_hash: string;
  modern_hash: string;
  legacy_time_ms: number;
  modern_time_ms: number;
  performance_delta: number;
  test_results: any[];
}

function hashOutput(data: any): string {
  const crypto = require('crypto');
  const serialized = JSON.stringify(data, Object.keys(data).sort());
  return crypto.createHash('sha256').update(serialized).digest('hex');
}

function executeCode(code: string, input: any): { result: any; time: number; error: string | null } {
  const startTime = Date.now();
  try {
    // Create a safe execution context
    const func = new Function('input', `
      ${code}
      return processInput(input);
    `);
    const result = func(input);
    const time = Date.now() - startTime;
    return { result, time, error: null };
  } catch (error: any) {
    const time = Date.now() - startTime;
    return { result: null, time, error: error.message };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body: ModernizationRequest = await request.json();
    const { legacyCode, modernCode, testInputs } = body;

    if (!legacyCode || !modernCode || !testInputs || testInputs.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: legacyCode, modernCode, testInputs' },
        { status: 400 }
      );
    }

    const testResults = [];
    let totalLegacyTime = 0;
    let totalModernTime = 0;
    let matches = 0;
    let drifts = 0;

    // Execute tests
    for (const input of testInputs) {
      const legacyExecution = executeCode(legacyCode, input);
      const modernExecution = executeCode(modernCode, input);

      totalLegacyTime += legacyExecution.time;
      totalModernTime += modernExecution.time;

      const legacyHash = legacyExecution.error ? 'ERROR' : hashOutput(legacyExecution.result);
      const modernHash = modernExecution.error ? 'ERROR' : hashOutput(modernExecution.result);
      const parityStatus = legacyHash === modernHash ? 'MATCH' : 'DRIFT';

      if (parityStatus === 'MATCH') matches++;
      else drifts++;

      testResults.push({
        input,
        legacy_result: legacyExecution.result,
        modern_result: modernExecution.result,
        legacy_error: legacyExecution.error,
        modern_error: modernExecution.error,
        legacy_hash: legacyHash,
        modern_hash: modernHash,
        parity_status: parityStatus,
        legacy_time_ms: legacyExecution.time,
        modern_time_ms: modernExecution.time,
        performance_delta: modernExecution.time - legacyExecution.time
      });
    }

    const avgLegacyTime = totalLegacyTime / testInputs.length;
    const avgModernTime = totalModernTime / testInputs.length;
    const performanceImprovement = ((avgLegacyTime - avgModernTime) / avgLegacyTime) * 100;

    const result: ParityResult = {
      timestamp: new Date().toISOString(),
      parity_status: drifts === 0 ? 'MATCH' : 'DRIFT',
      legacy_hash: hashOutput(testResults.map(r => r.legacy_result)),
      modern_hash: hashOutput(testResults.map(r => r.modern_result)),
      legacy_time_ms: avgLegacyTime,
      modern_time_ms: avgModernTime,
      performance_delta: avgModernTime - avgLegacyTime,
      test_results: testResults
    };

    const summary = {
      total_tests: testInputs.length,
      matches,
      drifts,
      parity_percentage: ((matches / testInputs.length) * 100).toFixed(2),
      avg_legacy_time_ms: avgLegacyTime.toFixed(2),
      avg_modern_time_ms: avgModernTime.toFixed(2),
      performance_improvement: performanceImprovement.toFixed(2),
      status: drifts === 0 ? 'SUCCESS' : 'NEEDS_REVIEW'
    };

    return NextResponse.json({
      success: true,
      result,
      summary
    });

  } catch (error: any) {
    console.error('Modernization error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// Made with Bob
