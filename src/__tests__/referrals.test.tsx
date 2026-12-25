import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReferralDetails } from '../components/ReferralDetails'
import { ReferralTable, sortReferrals } from '../components/ReferralTable'

const referral = {
  referral_id: 7,
  company: 'Example Company',
  title: 'Welcome offer',
  amount: 10,
  description: 'A discount for new customers',
  instructions: 'Use code WELCOME7 at checkout.',
  offer_url: 'https://example.com/offers/welcome',
  code: 'WELCOME7',
}

describe('ReferralTable', () => {
  it('renders referral data in a table', () => {
    const html = renderToString(<ReferralTable referrals={[referral]} />)

    expect(html).toContain('Example Company')
    expect(html).toContain('Welcome offer')
    expect(html).toContain('A discount for new customers')
    expect(html).toContain('WELCOME7')
    expect(html).toContain('>10</td>')
    expect(html.indexOf('>Offer</button>')).toBeLessThan(
      html.indexOf('>Amount<span'),
    )
    expect(html.indexOf('>Amount<span')).toBeLessThan(
      html.indexOf('>Description</button>'),
    )
    expect(html).toContain('href="/referrals/7"')
    expect(html).toContain('aria-sort="descending"')
    expect(html).toContain('aria-hidden="true">↓</span>')
    expect(html).toContain('<td')
    expect(html).toContain('>7</a>')
  })

  it('defaults to sorting by amount descending', () => {
    const html = renderToString(
      <ReferralTable
        referrals={[
          referral,
          {
            ...referral,
            referral_id: 8,
            title: 'Higher offer',
            amount: 15,
          },
        ]}
      />,
    )

    expect(html.indexOf('href="/referrals/8"')).toBeLessThan(
      html.indexOf('href="/referrals/7"'),
    )
    expect(html).toContain('aria-sort="descending"')
  })

  it('sorts rows locally without mutating the original list', () => {
    const referrals = [
      { ...referral, referral_id: 7, amount: 10 },
      { ...referral, referral_id: 8, amount: 5 },
    ]

    const ascending = sortReferrals(referrals, 'amount', 'ascending')
    const descending = sortReferrals(referrals, 'amount', 'descending')

    expect(ascending.map(({ referral_id }) => referral_id)).toEqual([8, 7])
    expect(descending.map(({ referral_id }) => referral_id)).toEqual([7, 8])
    expect(referrals.map(({ referral_id }) => referral_id)).toEqual([7, 8])
  })

  it('shows an empty state when there are no referrals', () => {
    const html = renderToString(<ReferralTable referrals={[]} />)

    expect(html).toContain('No referrals are available yet.')
    expect(html).toContain('role="status"')
  })
})

describe('ReferralDetails', () => {
  it('renders the complete details for a referral', () => {
    const html = renderToString(<ReferralDetails referral={referral} />)

    expect(html).toContain('Welcome offer')
    expect(html).toContain('Example Company')
    expect(html).toContain('Use code WELCOME7 at checkout.')
    expect(html).toContain('https://example.com/offers/welcome')
    expect(html).toContain('WELCOME7')
  })

  it('shows fallback text when optional referral details are missing', () => {
    const html = renderToString(
      <ReferralDetails
        referral={{
          ...referral,
          instructions: null,
          offer_url: null,
        }}
      />,
    )

    expect(html).toContain('No instructions provided.')
    expect(html).toContain('No offer URL provided.')
  })
})
