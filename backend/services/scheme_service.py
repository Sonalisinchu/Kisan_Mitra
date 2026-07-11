"""
Government Scheme Service
Rule-based eligibility checking for PM-KISAN, PMFBY, KCC
Rules encoded from official government scheme guidelines
"""

def check_scheme_eligibility(scheme, land_size, annual_income=None, state='', crop=''):
    """
    Check eligibility for government schemes based on official criteria
    
    Schemes:
    1. PM-KISAN: Income support for farmers
    2. PMFBY: Pradhan Mantri Fasal Bima Yojana (crop insurance)
    3. KCC: Kisan Credit Card (NABARD)
    """
    results = {}
    
    if scheme == 'all':
        # Check all schemes
        results['pm_kisan'] = _check_pm_kisan(land_size, annual_income)
        results['pmfby'] = _check_pmfby(land_size, state, crop)
        results['kcc'] = _check_kcc(land_size)
    elif scheme == 'pm-kisan':
        results['pm_kisan'] = _check_pm_kisan(land_size, annual_income)
    elif scheme == 'pmfby':
        results['pmfby'] = _check_pmfby(land_size, state, crop)
    elif scheme == 'kcc':
        results['kcc'] = _check_kcc(land_size)
    else:
        return {
            'success': False,
            'error': f'Unknown scheme: {scheme}. Valid options: pm-kisan, pmfby, kcc, all'
        }
    
    return {
        'success': True,
        'results': results,
        'note': 'These are preliminary checks. Final eligibility determined by concerned authorities.'
    }

def _check_pm_kisan(land_size, annual_income):
    """
    PM-KISAN Eligibility Check
    Official source: https://pmkisan.gov.in
    
    Criteria (as per official guidelines):
    - All landholding farmers
    - Exclusions: Institutional landholders, farmers holding constitutional posts,
      income tax payees, government employees
    """
    eligible = True
    reasons = []
    exclusions = []
    
    # Basic eligibility
    if land_size > 0:
        reasons.append("You are a landholding farmer")
    else:
        eligible = False
        reasons.append("No landholding - not eligible")
    
    # Income check (if provided)
    # Note: Actual income tax payee status needs to be verified separately
    if annual_income and annual_income > 0:
        if annual_income <= 200000:
            reasons.append("Income below taxable limit (likely eligible)")
        else:
            exclusions.append("Income above ₹2 lakhs - may be subject to additional verification")
    
    benefit = "₹6,000 per year in three equal installments of ₹2,000 each"
    
    return {
        'scheme_name': 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
        'eligible': eligible,
        'benefit': benefit if eligible else None,
        'reasons': reasons,
        'exclusions': exclusions,
        'application_link': 'https://pmkisan.gov.in/RegistrationForm.aspx',
        'helpline': '155261 / 011-24300606',
        'documents_required': [
            'Aadhaar Card',
            'Bank Account Details (with IFSC)',
            'Land Ownership Documents',
            'Mobile Number'
        ]
    }

def _check_pmfby(land_size, state, crop):
    """
    PMFBY (Pradhan Mantri Fasal Bima Yojana) Eligibility Check
    Official source: https://pmfby.gov.in
    
    Criteria:
    - All farmers growing notified crops in notified areas
    - Voluntary for non-loanee farmers
    - Compulsory for loanee farmers
    """
    eligible = True
    reasons = []
    
    if land_size > 0:
        reasons.append("Landholding farmer - eligible for crop insurance")
    else:
        eligible = False
        reasons.append("No landholding - not eligible")
        return {
            'scheme_name': 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
            'eligible': False,
            'reasons': reasons
        }
    
    # Premium rates (farmer's share)
    premium_rates = {
        'kharif': '2% of Sum Insured',
        'rabi': '1.5% of Sum Insured',
        'annual_commercial_horticulture': '5% of Sum Insured'
    }
    
    notes = []
    if crop:
        notes.append(f"Check if {crop} is a notified crop in your area")
    if state:
        notes.append(f"Contact local agriculture office in {state} for notified crops list")
    
    return {
        'scheme_name': 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
        'eligible': eligible,
        'benefit': 'Comprehensive crop insurance covering all stages from sowing to post-harvest',
        'premium_rates': premium_rates,
        'reasons': reasons,
        'notes': notes,
        'application_link': 'https://pmfby.gov.in',
        'application_deadline': 'Generally 2 weeks before crop sowing/planting',
        'documents_required': [
            'Aadhaar Card',
            'Bank Account Details',
            'Land Records',
            'Sowing Certificate (if applicable)'
        ]
    }

def _check_kcc(land_size):
    """
    KCC (Kisan Credit Card) Eligibility Check
    Official source: https://www.nabard.org
    
    Criteria:
    - All farmers (owner cultivators, tenant farmers, sharecroppers)
    - SHG members engaged in agriculture, fisheries, animal husbandry
    """
    eligible = True
    reasons = []
    
    if land_size > 0:
        reasons.append("Landholding farmer - eligible for Kisan Credit Card")
    else:
        # Even tenant farmers are eligible
        reasons.append("Tenant farmers and sharecroppers are also eligible")
        eligible = True
    
    # Credit limit calculation (approximate)
    # Actual limit depends on area, crop, and bank assessment
    if land_size > 0:
        estimated_limit = land_size * 100000  # Rough estimate: ₹1 lakh per acre
        limit_note = f"Estimated credit limit: ₹{estimated_limit:,.0f} (varies by crop and bank)"
    else:
        limit_note = "Credit limit determined by bank based on cultivation plan"
    
    return {
        'scheme_name': 'KCC (Kisan Credit Card)',
        'eligible': eligible,
        'benefit': 'Flexible credit for cultivation and other agricultural needs',
        'interest_rate': '7% per annum (subject to timely repayment)',
        'additional_benefits': [
            'Interest subvention of 2% (effective rate 5%)',
            'Additional 3% interest subvention on prompt repayment',
            'Accident insurance cover of ₹50,000',
            'Personal accident insurance of ₹10 lakhs (age 18-70)'
        ],
        'reasons': reasons,
        'credit_limit_note': limit_note,
        'application_process': 'Apply at nearest bank branch (all major banks participate)',
        'documents_required': [
            'Aadhaar Card',
            'Land Ownership/Tenancy Documents',
            'Two Passport Size Photos',
            'Address Proof',
            'Income Proof'
        ],
        'participating_banks': 'All Commercial Banks, RRBs, and Cooperative Banks'
    }
