import java.io.*;
import java.util.*;

public class Optimal {
    static int solve(int[] nums, int k) {
        HashMap<Integer, Integer> counts = new HashMap<>();
        int total = 0, best = 0;
        for (int i = 0; i < nums.length; i++) {
            counts.merge(nums[i], 1, Integer::sum);
            total += nums[i];
            if (i >= k) {
                int y = nums[i - k];
                total -= y;
                counts.merge(y, -1, Integer::sum);
                if (counts.get(y) == 0) counts.remove(y);
            }
            if (i >= k - 1 && counts.size() == k) best = Math.max(best, total);
        }
        return best;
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
