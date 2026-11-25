'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CreditCard, CheckCircle2, ArrowRight, Calculator, Info } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { calculateFee, FeeSlab } from '@/utils/feeCalc';

export default function PublicRegistrationPage() {
  const { isAuthenticated } = useDelegateAuth();
  const feeStructure = BROCHURE_DATA.feeStructure;

  const [selectedCategoryCode, setSelectedCategoryCode] = useState(feeStructure[0].code);
  const [selectedSlab, setSelectedSlab] = useState<FeeSlab>('early');

  const activeFeeItem = feeStructure.find(f => f.code === selectedCategoryCode) || feeStructure[0];
  const feeCalculation = calculateFee(activeFeeItem, selectedSlab);

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">Delegate Registration & Payments</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Registration Fees & PhonePe Checkout
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Concessional early bird rates valid until 20 June 2027. Regular registration accepted until 10 July 2027.
          </p>
        </div>

        {/* Dark Fee Structure Card */}
        <div
          className="card-dark mb-5"
          style={{
            boxShadow: '0 12px 35px rgba(11, 31, 58, 0.25)',
            overflowX: 'auto'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
                Delegate Fee Structure (INR)
              </h2>
              <span style={{ fontSize: '0.8125rem', color: 'var(--amber-500)', fontWeight: 600 }}>
                Early Bird Closes: 20 June 2027 • Regular: 21 June – 10 July 2027
              </span>
            </div>
            <div style={{ fontSize: '0.75rem', color: '#CBD5E1', backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-pill)' }}>
              All amounts in Indian Rupees (₹)
            </div>
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.15)', fontSize: '0.8125rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Delegate Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Early Bird (INR)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Regular (INR)</th>
                <th style={{ padding: '0.75rem 1rem' }}>Description & Scope</th>
              </tr>
            </thead>
            <tbody>
              {feeStructure.map((row, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: idx === feeStructure.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                    fontSize: '0.9375rem'
                  }}
                >
                  <td style={{ padding: '1rem', fontWeight: 700, color: '#FFFFFF' }}>
                    {row.category}
                  </td>
                  <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#60A5FA', fontSize: '1.1rem' }}>
                    ₹{row.earlyInr.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '1rem', fontFamily: 'var(--font-mono)', fontWeight: 800, color: 'var(--amber-500)', fontSize: '1.1rem' }}>
                    ₹{row.regularInr.toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.8125rem', color: '#CBD5E1', lineHeight: 1.5 }}>
                    {row.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Under-table Note per Section 8 */}
          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', fontSize: '0.8125rem', color: '#94A3B8', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Info size={15} style={{ color: 'var(--amber-500)', flexShrink: 0 }} />
            <span>
              Category rules to be confirmed by the Convenor. Fees include conference participation, conference kit, refreshments/meals, and the applicable certificate. Publication charges, if any, will be notified separately.
            </span>
          </div>
        </div>

        {/* Interactive Fee Calculator & Fee Summary Card */}
        <div className="row g-4 mb-5">
          {/* Left: Calculator Input Card */}
          <div className="col-lg-6">
            <div className="card-academic" style={{ height: '100%', padding: '2.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
                <div className="icon-tile icon-tile-blue">
                  <Calculator size={20} />
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Interactive Fee Calculator
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <label className="form-label" htmlFor="calc-category">
                    Select Delegate Category
                  </label>
                  <select
                    id="calc-category"
                    value={selectedCategoryCode}
                    onChange={e => setSelectedCategoryCode(e.target.value)}
                    className="form-control-custom"
                  >
                    {feeStructure.map(item => (
                      <option key={item.code} value={item.code}>
                        {item.category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">
                    Registration Period / Timing
                  </label>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <label
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1rem',
                        border: selectedSlab === 'early' ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: selectedSlab === 'early' ? 'var(--blue-50)' : 'var(--surface)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.875rem'
                      }}
                    >
                      <input
                        type="radio"
                        name="slab"
                        checked={selectedSlab === 'early'}
                        onChange={() => setSelectedSlab('early')}
                        style={{ accentColor: 'var(--blue-600)' }}
                      />
                      <span>Early Bird (≤ 20 Jun)</span>
                    </label>

                    <label
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.75rem 1rem',
                        border: selectedSlab === 'regular' ? '2px solid var(--amber-500)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: selectedSlab === 'regular' ? 'var(--amber-50)' : 'var(--surface)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.875rem'
                      }}
                    >
                      <input
                        type="radio"
                        name="slab"
                        checked={selectedSlab === 'regular'}
                        onChange={() => setSelectedSlab('regular')}
                        style={{ accentColor: 'var(--amber-500)' }}
                      />
                      <span>Regular (21 Jun – 10 Jul)</span>
                    </label>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)', fontSize: '0.8125rem', color: 'var(--muted)' }}>
                {activeFeeItem.description}
              </div>
            </div>
          </div>

          {/* Right: Dark Fee Summary Card */}
          <div className="col-lg-6">
            <div
              className="card-dark"
              style={{
                height: '100%',
                padding: '2.25rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: 'var(--shadow-lg)'
              }}
            >
              <div>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--amber-500)', display: 'block', marginBottom: '0.25rem' }}>
                  FEE CALCULATION SUMMARY
                </span>
                <h3 style={{ fontSize: '1.4rem', color: '#FFFFFF', marginBottom: '1.5rem' }}>
                  {feeCalculation.categoryLabel}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginBottom: '1.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: '#94A3B8' }}>Applicable Window:</span>
                    <span style={{ fontWeight: 700, color: '#FFFFFF' }}>
                      {feeCalculation.slab === 'early' ? 'Early Bird Window' : 'Regular Registration'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '0.5rem' }}>
                    <span style={{ color: '#94A3B8' }}>Base Delegate Fee:</span>
                    <span style={{ fontWeight: 700, color: '#FFFFFF' }}>
                      {feeCalculation.formattedAmount}
                    </span>
                  </div>

                  {feeCalculation.savingsInr > 0 && feeCalculation.slab === 'early' && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#34D399' }}>
                      <span>Early Bird Savings:</span>
                      <span style={{ fontWeight: 700 }}>₹{feeCalculation.savingsInr.toLocaleString('en-IN')} off</span>
                    </div>
                  )}
                </div>

                {/* Total in Large Green */}
                <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)', padding: '1.25rem', borderRadius: 'var(--radius-md)', textAlign: 'center', marginBottom: '1.5rem' }}>
                  <span style={{ fontSize: '0.75rem', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Total Payable Amount
                  </span>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5rem', fontWeight: 800, color: '#34D399', lineHeight: 1.1 }}>
                    {feeCalculation.formattedAmount}
                  </div>
                </div>

                <div style={{ fontSize: '0.75rem', color: '#94A3B8', lineHeight: 1.5 }}>
                  *Includes access to all technical sessions, conference kit, lunch and high-tea on both days, and official participation certificate.
                </div>
              </div>

              {/* Action Button */}
              <div style={{ marginTop: '2rem' }}>
                <Link
                  href={isAuthenticated ? "/delegate/fees" : "/delegate/login?redirect=/delegate/fees"}
                  className="btn-primary"
                  style={{ width: '100%', padding: '0.85rem' }}
                >
                  <span>{isAuthenticated ? "Continue to Registration & Payment" : "Log in to Register"}</span>
                  <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
