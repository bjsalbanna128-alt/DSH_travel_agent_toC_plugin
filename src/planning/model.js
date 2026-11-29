/** 行程数据到页面视图的纯映射。 */

    const AGENT_SEQUENCE = [
      'parse_request', 'attraction_node', 'hotel_node', 'route_node',
      'restaurant_node', 'transport_node', 'itinerary_compiler_node', 'constraint_validator_node',
    ]

    function money(value) {
      const n = Number(value || 0)
      return n.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
    }

    function travelModeLabel(mode) {
      const map = { walking: '步行', metro: '地铁', taxi: '打车', bus: '公交', driving: '自驾', train: '高铁' }
      return map[mode] || (mode || '交通')
    }

    /** itinerary.day_plans → 时间轴要用的天数据 */
    function toDays(itinerary) {
      const plans = (itinerary && itinerary.day_plans) || []
      return plans.map((day) => {
        const nodes = []
        const attractions = day.attractions || []
        attractions.forEach((item, index) => {
          nodes.push({
            tag: '第' + (index + 1) + '站',
            title: item.name,
            sub: [item.category === 'cultural' ? '人文' : '', item.visit_duration_hours ? '游玩约 ' + item.visit_duration_hours + ' 小时' : '',
              item.rating ? '评分 ' + item.rating : '', item.ticket_price_cny ? '门票 ¥' + money(item.ticket_price_cny) : '免门票']
              .filter(Boolean).join(' · '),
            right: item.recommended_reason || item.description || '',
            scene: 'chengdu',
          })
        })
        if (day.route) {
          nodes.push({
            tag: '路线',
            title: travelModeLabel(day.route.travel_mode) + ' · ' + day.route.total_distance_km + ' km',
            sub: '预计 ' + day.route.estimated_travel_time_minutes + ' 分钟，串联当天 ' + attractions.length + ' 个点',
            right: '',
          })
        }
        if (day.lunch) {
          nodes.push({
            tag: '午餐',
            title: day.lunch.name,
            sub: [day.lunch.cuisine, day.lunch.avg_price_per_person_cny ? '人均 ¥' + money(day.lunch.avg_price_per_person_cny) : '',
              (day.lunch.must_try_dishes || []).length ? '招牌：' + day.lunch.must_try_dishes.join('、') : ''].filter(Boolean).join(' · '),
            right: '',
          })
        }
        if (day.dinner) {
          nodes.push({
            tag: '晚餐',
            title: day.dinner.name,
            sub: [day.dinner.cuisine, day.dinner.avg_price_per_person_cny ? '人均 ¥' + money(day.dinner.avg_price_per_person_cny) : '']
              .filter(Boolean).join(' · '),
            right: '',
          })
        }
        if (day.hotel) {
          nodes.push({
            tag: '住宿',
            title: day.hotel.name,
            sub: [day.hotel.area, day.hotel.price_per_night_cny ? '¥' + money(day.hotel.price_per_night_cny) + '/晚' : '价格待询',
              day.hotel.rating ? '评分 ' + day.hotel.rating : ''].filter(Boolean).join(' · '),
            right: (day.hotel.amenities || []).slice(0, 2).join(' / '),
          })
        }
        return {
          n: day.day,
          label: attractions.length > 0 ? attractions[0].name : '第 ' + day.day + ' 天',
          date: day.date || '',
          tag: attractions.length + ' 个点',
          notes: day.notes || '',
          nodes,
        }
      })
    }

    /** 费用明细：金额都来自真实数据，缺的标"待询" */
    function costRows(itinerary, travelers) {
      const plans = (itinerary && itinerary.day_plans) || []
      const people = Math.max(1, travelers || 1)
      let tickets = 0
      let meals = 0
      let hotel = 0
      let hotelNights = 0
      for (const day of plans) {
        for (const item of day.attractions || []) tickets += Number(item.ticket_price_cny || 0) * people
        for (const meal of [day.lunch, day.dinner]) if (meal) meals += Number(meal.avg_price_per_person_cny || 0) * people
        if (day.hotel && Number(day.hotel.price_per_night_cny || 0) > 0) {
          hotel += Number(day.hotel.price_per_night_cny)
          hotelNights += 1
        }
      }
      const rows = [
        { name: '住宿', sub: hotelNights > 0 ? hotelNights + ' 晚' : '未检索到可订库存', value: hotel > 0 ? '¥' + money(hotel) : '待询' },
        { name: '门票', sub: people + ' 人', value: tickets > 0 ? '¥' + money(tickets) : '免票 / 待询' },
        { name: '餐饮', sub: '午晚餐 · ' + people + ' 人', value: meals > 0 ? '¥' + money(meals) : '待询' },
      ]
      const intercity = (itinerary && itinerary.intercity_estimates) || []
      if (intercity.length > 0) {
        const first = intercity[0]
        rows.push({
          name: '城际交通',
          sub: (first.from_location || '') + ' → ' + (first.to_location || ''),
          value: first.price_cny_min ? '¥' + money(first.price_cny_min) + '–' + money(first.price_cny_max) : '待询',
        })
      }
      return rows
    }

    function tripView(trip) {
      const source = trip || {}
      // approval_required / done 事件把行程放在 data 里；GET /trips/{id} 放在 itinerary 里
      const itinerary = source.itinerary || (source.data && source.data.day_plans ? source.data : {}) || {}
      const request = source.travel_request || {}
      const travelers = (request.travelers && (request.travelers.adults + request.travelers.children + request.travelers.elderly)) || 2
      return {
        id: source.id || source.trip_id,
        threadId: source.thread_id || source.threadId || '',
        version: source.version,
        status: source.status,
        title: itinerary.title || source.title || '行程',
        destination: itinerary.destination || source.destination || '',
        days: itinerary.duration_days || source.duration_days || 0,
        budget: itinerary.total_budget_estimate_cny || source.budget_total || 0,
        tips: itinerary.overall_tips || '',
        travelers,
        questions: source.question || '',
        options: source.options || [],
        dayList: toDays(itinerary),
        costs: costRows(itinerary, travelers),
        raw: itinerary,
      }
    }

    /* ---------- 数据 ---------- */

export { AGENT_SEQUENCE, money, travelModeLabel, toDays, costRows, tripView }
