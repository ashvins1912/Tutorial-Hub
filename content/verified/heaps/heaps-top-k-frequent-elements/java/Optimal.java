import java.io.*;
import java.util.*;

public class Optimal {
    static int[] solve(int[] nums, int k) {
        if (k < 1) return new int[0];
        HashMap<Integer, Integer> cnt = new HashMap<>();
        for (int x : nums) cnt.merge(x, 1, Integer::sum);
        PriorityQueue<Integer> pq = new PriorityQueue<>((x, y) -> {
            int cx = cnt.get(x), cy = cnt.get(y);
            if (cx != cy) return cx - cy;
            return y - x;
        });
        for (int x : cnt.keySet()) {
            pq.add(x);
            if (pq.size() > k) pq.poll();
        }
        int[] res = new int[pq.size()];
        int i = 0;
        for (int x : pq) res[i++] = x;
        Arrays.sort(res);
        return res;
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
            String[] f = line.split(";", -1);
            out.append(format(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
