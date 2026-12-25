import java.io.*;
import java.util.*;

public class Optimal {
    static class Twitter {
        int t = 0;
        Map<Integer, List<int[]>> tw = new HashMap<>();
        Map<Integer, Set<Integer>> fol = new HashMap<>();
        void postTweet(int u, int tid) { tw.computeIfAbsent(u, k -> new ArrayList<>()).add(new int[]{++t, tid}); }
        int[] getNewsFeed(int u) {
            Set<Integer> users = new HashSet<>(fol.getOrDefault(u, Collections.emptySet()));
            users.add(u);
            PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(b[0], a[0]));
            for (int uid : users) {
                List<int[]> lst = tw.get(uid);
                if (lst != null && !lst.isEmpty()) {
                    int idx = lst.size() - 1;
                    pq.offer(new int[]{lst.get(idx)[0], lst.get(idx)[1], uid, idx});
                }
            }
            List<Integer> res = new ArrayList<>();
            while (!pq.isEmpty() && res.size() < 10) {
                int[] cur = pq.poll();
                res.add(cur[1]);
                if (cur[3] > 0) {
                    int ni = cur[3] - 1;
                    int[] prev = tw.get(cur[2]).get(ni);
                    pq.offer(new int[]{prev[0], prev[1], cur[2], ni});
                }
            }
            return res.stream().mapToInt(Integer::intValue).toArray();
        }
        void follow(int a, int b) { if (a != b) fol.computeIfAbsent(a, k -> new HashSet<>()).add(b); }
        void unfollow(int a, int b) { Set<Integer> s = fol.get(a); if (s != null) s.remove(b); }
    }
    static int[] ints(String s) {
        s = s.trim();
        if (s.isEmpty()) return new int[0];
        String[] p = s.split(",");
        int[] a = new int[p.length];
        for (int i = 0; i < p.length; i++) a[i] = Integer.parseInt(p[i].trim());
        return a;
    }
    static String format(int[] v) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < v.length; i++) { if (i > 0) sb.append(','); sb.append(v[i]); }
        return sb.toString();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String[] els = line.split("\\|", -1);
            String[] c = els[0].split(" ");
            Twitter obj = new Twitter();
            List<String> res = new ArrayList<>();
            for (int k = 1; k < els.length; k++) {
                String[] t = els[k].split(" ");
                switch (t[0]) {
                case "postTweet": { obj.postTweet(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "follow": { obj.follow(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "unfollow": { obj.unfollow(Integer.parseInt(t[1]), Integer.parseInt(t[2])); res.add("null"); break; }
                case "getNewsFeed": { res.add(format(obj.getNewsFeed(Integer.parseInt(t[1])))); break; }
                default: res.add("?");
                }
            }
            out.append(String.join("|", res)).append('\n');
        }
        System.out.print(out);
    }
}
