import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ReferralDetails } from '../components/ReferralDetails'
import {
  ReferralTable,
  getReferralTableColumns,
  sortReferrals,
} from '../components/ReferralTable'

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
    expect(html.indexOf('>Description</button>')).toBeLessThan(
      html.indexOf('>Code</button>'),
    )
    expect(html.indexOf('>Code</button>')).toBeLessThan(
      html.indexOf('>Company</button>'),
    )
    expect(html.indexOf('>Company</button>')).toBeLessThan(
      html.indexOf('>Details</button>'),
    )
    expect(html).toContain('href="/referrals/7"')
    expect(html).toContain('aria-sort="descending"')
    expect(html).toContain('aria-hidden="true">↓</span>')
    expect(html).toContain('<td')
    expect(html).toContain('>View</a>')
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

  it('shows ten rows per page by default with local pagination controls', () => {
    const referrals = Array.from({ length: 12 }, (_, index) => ({
      ...referral,
      referral_id: index + 1,
      amount: 12 - index,
    }))
    const html = renderToString(<ReferralTable referrals={referrals} />)

    expect(html).toContain('aria-label="Rows per page"')
    expect(html).toContain('<option value="10" selected="">10</option>')
    expect(html).toContain('<option value="20">20</option>')
    expect(html).toContain('<option value="50">50</option>')
    expect(html).toMatch(
      /Showing <!-- -->1<!-- -->–<!-- -->10<!-- --> of <!-- -->12/,
    )
    expect(html).toMatch(/Page <!-- -->1<!-- --> of <!-- -->2/)
    expect(html).toContain('href="/referrals/10"')
    expect(html).not.toContain('href="/referrals/12"')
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

  it('only adds personal columns for signed-in users and keeps Company second from right', () => {
    const signedOutColumns = getReferralTableColumns(false)
    const signedInColumns = getReferralTableColumns(true)

    expect(signedOutColumns.map(({ label }) => label)).not.toContain('My code')
    expect(signedOutColumns.map(({ label }) => label)).not.toContain('Done')
    expect(signedInColumns.map(({ label }) => label)).toEqual([
      'Offer',
      'Amount',
      'Description',
      'Code',
      'My code',
      'Done',
      'Company',
      'Details',
    ])
  })

  it('sorts the Done status in boolean order', () => {
    const referrals = [
      { ...referral, referral_id: 7, done: true },
      { ...referral, referral_id: 8, done: false },
    ]

    expect(
      sortReferrals(referrals, 'done', 'ascending').map(
        ({ referral_id }) => referral_id,
      ),
    ).toEqual([8, 7])
    expect(
      sortReferrals(referrals, 'done', 'descending').map(
        ({ referral_id }) => referral_id,
      ),
    ).toEqual([7, 8])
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
    expect(html).not.toContain('Referral ID')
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
