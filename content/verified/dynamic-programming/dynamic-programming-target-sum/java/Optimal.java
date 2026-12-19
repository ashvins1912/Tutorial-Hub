import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] nums, int target) {
        HashMap<Integer, Integer> ways = new HashMap<>();
        ways.put(0, 1);
        for (int x : nums) {
            HashMap<Integer, Integer> nxt = new HashMap<>();
            for (Map.Entry<Integer, Integer> e : ways.entrySet()) {
                nxt.merge(e.getKey() + x, e.getValue(), Integer::sum);
                nxt.merge(e.getKey() - x, e.getValue(), Integer::sum);
            }
            ways = nxt;
        }
        return ways.getOrDefault(target, 0);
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
            out.append(String.valueOf(solve(ints(f[0]), Integer.parseInt(f[1].trim())))).append('\n');
        }
        System.out.print(out);
    }
}
